## POST `/api/query` — EEG-based Question Answering

**Purpose:** Accepts an EEG file, retrieves the most similar known sentences, and generates an answer grounded in the retrieved evidence.

**Request type:** `multipart/form-data`

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | File | Yes | EEG file (`.npy` or `.csv`) |
| `question` | String | Yes | User's question (1–2000 characters) |
| `is_demo` | Boolean | No | Demo mode; defaults to `false` |
| `k` | Integer | No | Number of retrieved sentences (1–5), defaults to `5` |

**Successful response: HTTP 200**

Returns:
- `prediction`: EEG prediction and retrieved candidates
- `question`: submitted question
- `answer`: generated evidence-grounded answer
- `grounded_in`: evidence sentences supplied to the answer generator
- `llm_configured`: indicates whether the LLM is configured

The prediction includes:
- `model_version`
- `domain` (`label`, `confidence`)
- `retrieved` (rank, sentence, score, domain)
- `score_margin`
- `is_demo`
- `confidence_warning`
- `warnings`
- `scope_notice`

**Error responses:**
- `400`: Empty or invalid file
- `422`: Invalid file format, EEG shape/data, missing question, or invalid parameters
- `500`: Internal server error

**Important limitations:**
- Retrieval is based on EEG similarity to the known sentence bank, not on the user's question.
- The generated answer is restricted to retrieved evidence.
- Retrieved candidates are not proof of a person's private thoughts.
- This prototype is not a medical device.

## POST `/api/predict` — EEG Prediction

**Purpose:** Accepts an EEG file and returns the predicted domain and the most similar known sentences.

**Request type:** `multipart/form-data`

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | File | Yes | EEG file (`.npy` or `.csv`) |
| `is_demo` | Boolean | No | Demo mode; defaults to `true` |
| `k` | Integer | No | Number of retrieved sentences (1–5), defaults to `5` |

**Successful response: HTTP 200**

Returns:
- `model_version`: Model version
- `domain`: Predicted domain and confidence
- `retrieved`: Ranked candidate sentences with scores and domains
- `score_margin`: Difference between the top two retrieval scores
- `is_demo`: Indicates demo mode
- `confidence_warning`: Warning about unseen-subject limitations, if applicable
- `warnings`: List of applicable warnings
- `scope_notice`: Prototype limitations

**Error responses:**
- `400`: Empty or invalid file
- `422`: Invalid file format, EEG shape/data, or parameters
- `500`: Internal server error

**Important:** Retrieval is based on EEG similarity to the known sentence bank. Domain confidence is not sentence retrieval accuracy.


## POST `/api/answer` — Grounded Answer Generation

**Purpose:** Generates an answer to a user's question using retrieved EEG sentence evidence.

**Request type:** `application/json`

**Request body:**

```json
{
  "question": "What information is available about Henry Ford?",
  "retrieved": [
    {
      "rank": 1,
      "sentence": "Retrieved evidence sentence",
      "score": 0.25,
      "domain": "wikipedia"
    }
  ]
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `question` | String | Yes | User's question |
| `retrieved` | Array of objects | Yes | Retrieved evidence sentences |

Each evidence object contains:
- `rank`: Candidate ranking
- `sentence`: Retrieved sentence
- `score`: Similarity score
- `domain`: Predicted domain

**Successful response: HTTP 200**

Returns a generated answer grounded in the supplied evidence.

**Error responses:**
- `422`: Invalid or missing request fields
- `500`: Internal server error

**Important:** The answer generator must use the supplied evidence only. It should indicate when the evidence does not contain enough information rather than inventing facts.

## GET `/api/health` — Health Check

**Purpose:** Checks whether the AI service is running and whether the model is loaded.

**Request:** No parameters required.

**Successful response: HTTP 200**

```json
{
  "status": "ok",
  "model_loaded": true
}
```

**Response fields:**
- `status`: Service status
- `model_loaded`: Indicates whether the EEG model is loaded

## GET `/` — Root Endpoint

**Purpose:** Root endpoint of the AI service.

**Request:** No parameters required.
