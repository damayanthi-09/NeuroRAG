
import os
import httpx

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

load_dotenv()

from model.model_def import EEGInputError
from app.model_service import predict_file, get_model


app = FastAPI(
    title="NeuroRAG AI Service",
    version="1.0.0",
    description=(
        "Research prototype for matching EEG recorded while reading known "
        "sentences to a fixed training sentence bank. It does not decode "
        "private thoughts and is not a medical device."
    ),
)

UNSEEN_SUBJECT_WARNING = (
    "Unseen-subject limitation: leave-one-subject-out domain accuracy was "
    "58.3% (81/139), versus a 54.0% majority baseline "
    "(binomial p = 0.1747); this result was not statistically significant. "
    "A non-demo upload may come from an unseen subject, so its predicted "
    "domain and confidence may be unreliable."
)


class AnswerRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    retrieved: list[dict] = Field(default_factory=list, max_length=5)


@app.get("/")
def root():
    return {
        "service": "NeuroRAG AI Service",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "model_loaded": get_model().cfg["version"] == "v1",
    }


async def run_prediction(file: UploadFile, is_demo: bool, k: int):
    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty.",
        )

    try:
        result = predict_file(
            file.filename or "upload.csv",
            content,
            k=k,
        )
    except EEGInputError as exc:
        raise HTTPException(
            status_code=422,
            detail={
                "code": exc.code,
                "message": exc.message,
            },
        )
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {type(exc).__name__}: {exc}",
        )

    warning = None if is_demo else UNSEEN_SUBJECT_WARNING

    return {
        **result,
        "is_demo": is_demo,
        "confidence_warning": warning,
        "warnings": [] if is_demo else [warning],
        "scope_notice": (
            "EEG is recorded while a person reads known sentences. "
            "This prototype does not read private thoughts and is not "
            "a medical device."
        ),
    }


async def generate_grounded_answer(
    question: str,
    retrieved: list[dict],
) -> str:

    evidence = "\n".join(
        f'{i + 1}. [{item.get("domain", "unknown")}] '
        f'{item.get("sentence", "")}'
        for i, item in enumerate(retrieved[:5])
    )

    base_url = os.getenv("LLM_BASE_URL", "").rstrip("/")
    api_key = os.getenv("LLM_API_KEY", "")
    model = os.getenv("LLM_MODEL", "")

    if base_url and api_key and model:
        payload = {
            "model": model,
            "temperature": 0.2,
            "messages": [
                {
                    "role": "system",
                    "content": (
                        "Answer only using the retrieved evidence below. "
                        "The retrieved sentences are candidate matches, "
                        "not proof. Do not claim to know private thoughts "
                        "or what a person read. If evidence is insufficient, "
                        "say so. Cite evidence by its number.\n\nEvidence:\n"
                        + evidence
                    ),
                },
                {
                    "role": "user",
                    "content": question,
                },
            ],
        }

        async with httpx.AsyncClient(timeout=120) as client:
            response = await client.post(
                f"{base_url}/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                },
                json=payload,
            )
            response.raise_for_status()

            data = response.json()
            return data["choices"][0]["message"]["content"]

    if not retrieved:
        return "I don't have retrieved evidence to answer this question."

    lines = [
        f'- "{item.get("sentence", "")}" '
        f'({item.get("domain", "unknown")}, '
        f'retrieval rank {item.get("rank", "?")})'
        for item in retrieved[:5]
    ]

    return (
        "LLM is not configured, so this is an evidence-only fallback "
        "rather than a generated answer. These are candidate retrieved "
        "sentences, not confirmed transcripts:\n"
        + "\n".join(lines)
    )


def llm_configured():
    return bool(
        os.getenv("LLM_BASE_URL")
        and os.getenv("LLM_API_KEY")
        and os.getenv("LLM_MODEL")
    )


def handle_llm_error(exc):
    if isinstance(exc, httpx.HTTPStatusError):
        return HTTPException(
            status_code=502,
            detail=(
                f"Gemini HTTP {exc.response.status_code}: "
                f"{exc.response.text}"
            ),
        )

    if isinstance(exc, httpx.TimeoutException):
        return HTTPException(
            status_code=504,
            detail=f"LLM request timed out: {type(exc).__name__}",
        )

    if isinstance(exc, httpx.RequestError):
        return HTTPException(
            status_code=502,
            detail=f"LLM connection error: {type(exc).__name__}",
        )

    return HTTPException(
        status_code=502,
        detail=f"Unexpected LLM response: {exc}",
    )


@app.post("/api/predict")
async def predict(
    file: UploadFile = File(...),
    is_demo: bool = Form(False),
    k: int = Form(5, ge=1, le=5),
):
    return await run_prediction(file, is_demo, k)


@app.post("/api/answer")
async def answer(request: AnswerRequest):
    try:
        text = await generate_grounded_answer(
            request.question,
            request.retrieved,
        )

        return {
            "answer": text,
            "grounded_in": request.retrieved[:5],
            "llm_configured": llm_configured(),
        }

    except httpx.HTTPError as exc:
        raise handle_llm_error(exc)

    except (KeyError, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unexpected LLM response: {exc}",
        )


@app.post("/api/query")
async def query(
    file: UploadFile = File(...),
    question: str = Form(..., min_length=1, max_length=2000),
    is_demo: bool = Form(False),
    k: int = Form(5, ge=1, le=5),
):
    # Step 1: Predict domain and retrieve sentences
    prediction = await run_prediction(file, is_demo, k)

    # Step 2: Generate answer from actual retrieved sentences
    retrieved = prediction.get("retrieved", [])

    try:
        generated_answer = await generate_grounded_answer(
            question,
            retrieved,
        )
    except httpx.HTTPError as exc:
        raise handle_llm_error(exc)
    except (KeyError, ValueError) as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Unexpected LLM response: {exc}",
        )

    # Step 3: Return everything together
    return {
        "prediction": prediction,
        "question": question,
        "answer": generated_answer,
        "grounded_in": retrieved,
        "llm_configured": llm_configured(),
    }
