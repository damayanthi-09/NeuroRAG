# 🧠 NeuroRAG
### EEG-Based Semantic Retrieval and Retrieval-Augmented Generation

**Bridging neural signals and natural language through deep learning, semantic embeddings, and Large Language Models.**

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://neurorag-frontend.vercel.app/)
[![Frontend](https://img.shields.io/badge/Frontend-React-blue)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-Node.js-green)](https://nodejs.org/)
[![AI Service](https://img.shields.io/badge/AI-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![Deep Learning](https://img.shields.io/badge/Deep%20Learning-PyTorch-orange)](https://pytorch.org/)

---

## 📌 Overview

**NeuroRAG** is an experimental EEG-based AI application that explores the relationship between human brain activity and natural-language representations.

The system transforms EEG recordings into semantic embeddings using a trained deep-learning encoder. These embeddings are compared against precomputed sentence embeddings to retrieve relevant textual information. An LLM then uses the retrieved information as context to generate a response.

Instead of directly generating natural language from raw EEG signals, NeuroRAG follows an embedding-alignment and retrieval-based approach.

### Core Pipeline

**EEG Signal → EEG Encoder → Semantic Embedding → Similarity Retrieval → Relevant Text → LLM → Response**

The project integrates neuroscience-inspired data processing, deep learning, natural-language processing, information retrieval, and full-stack web development.

---

## 🎯 Problem Statement

EEG recordings contain complex temporal patterns associated with brain activity. Mapping these signals to meaningful language representations is challenging because:

- EEG signals are noisy and contain complex temporal information.
- Neural activity and linguistic representations exist in different representation spaces.
- Directly generating coherent sentences from EEG representations is difficult.
- A mechanism is needed to identify relevant textual information from learned neural representations.

NeuroRAG explores whether EEG representations can be aligned with text embeddings and used for semantic retrieval.

---

## ✨ Key Features

- **EEG Signal Input:** Accepts numerical EEG recordings for inference.
- **EEG Preprocessing:** Validates and prepares EEG data for the trained model.
- **Deep Learning Encoder:** Extracts temporal and contextual features using Conv1D and Transformer encoder layers.
- **Text Representation:** Uses a pretrained BART-base encoder to create sentence embeddings.
- **Embedding Alignment:** Learns to align EEG representations with corresponding text representations.
- **Semantic Retrieval:** Uses cosine similarity to retrieve relevant sentences.
- **LLM Integration:** Generates responses using retrieved textual evidence as context.
- **Full-Stack Application:** Integrates a React frontend, Node.js backend, and Python AI service.
- **Access Management:** Includes an authentication and administrator-controlled access workflow.

---

## 🏗️ System Architecture

NeuroRAG consists of three main application services and a dual-encoder research pipeline.

### 1. Frontend — React

The frontend provides the user-facing application.

Responsibilities:
- User interface and navigation.
- Authentication and access-request interface.
- EEG file upload.
- API communication.
- Display of retrieved information and generated responses.

### 2. Backend — Node.js and Express

The backend manages application-level functionality.

Responsibilities:
- API routing.
- Authentication and authorization.
- Request handling and validation.
- Communication between the frontend and AI service.
- Returning application and inference responses.

### 3. AI Service — Python and FastAPI

The AI service handles machine-learning inference and retrieval.

Responsibilities:
- EEG input validation and preprocessing.
- Trained EEG encoder inference.
- Embedding generation.
- Similarity-based retrieval.
- LLM integration.
- Returning generated responses.

### High-Level Application Architecture

```mermaid
flowchart TD
    U[User] --> FE[React Frontend]
    FE -->|HTTP Requests| BE[Node.js + Express Backend]
    BE -->|AI API Requests| AI[Python FastAPI Service]

    AI --> PRE[EEG Preprocessing]
    PRE --> ENC[Trained EEG Encoder]
    ENC --> EMB[768-D EEG Embedding]

    EMB --> RET[Semantic Similarity Retrieval]
    DB[(Stored BART Text Embeddings)] --> RET

    RET --> CTX[Retrieved Textual Evidence]
    CTX --> LLM[LLM Integration]
    LLM --> RES[Generated Response]

    RES --> BE
    BE --> FE
    FE --> U
```

---

## 🧠 Dual-Encoder Architecture

A central component of NeuroRAG is the use of two encoders:

1. An EEG encoder that learns representations from brain signals.
2. A text encoder that creates semantic representations of natural-language sentences.

Both encoders produce 768-dimensional embeddings.

### 1. EEG Encoder

The EEG encoder transforms preprocessed EEG recordings into text-aligned representations.

**Architecture:**

```text
Input EEG
(105 Channels × 512 Samples)
          |
          v
       Conv1D
          |
          v
 Transformer Encoder
       Layer 1
          |
          v
 Transformer Encoder
       Layer 2
          |
          v
     Mean Pooling
          |
          v
    Projection Head
      128 → 768
          |
          v
   L2 Normalization
          |
          v
  EEG Embedding
      (768-D)
```

#### Architecture Components

| Component | Purpose |
|---|---|
| Conv1D | Extracts local temporal features from EEG signals |
| Transformer Encoder | Learns contextual relationships across temporal positions |
| Mean Pooling | Aggregates temporal representations into a fixed-size vector |
| Projection Head | Maps the pooled EEG representation from 128 to 768 dimensions |
| L2 Normalization | Scales the final embedding to unit length |

The model uses two pre-norm Transformer encoder layers, with four attention heads and a feed-forward dimension of 512.

The encoder is designed as a compact architecture with approximately 721,666 trainable parameters.

### 2. Text Encoder — BART-base

**BART-base** is used as a pretrained, frozen text encoder.

Its purpose is to convert natural-language sentences into semantic embeddings.

**Text Encoding Pipeline:**

```text
Natural Language Sentence
          |
          v
    BART-base Encoder
          |
          v
  Text Representation
          |
          v
  768-D Text Embedding
```

Responsibilities:

- Processes natural-language sentences.
- Extracts contextual semantic representations.
- Produces 768-dimensional text embeddings.
- Provides the text representation targets used during EEG-text alignment training.
- Produces the stored sentence embeddings used for retrieval.

The BART-base encoder remains frozen during the embedding-alignment training process.

### 3. How the Two Encoders Work Together

During training, corresponding EEG recordings and sentences are represented independently.

- The EEG encoder learns to map EEG signals into a 768-dimensional embedding space.
- BART-base produces the corresponding 768-dimensional text embeddings.
- The training objective encourages matching EEG and text representations to become more similar.

The two encoders therefore learn representations that can be compared using semantic similarity.

**Important:** Having the same embedding dimension does not automatically make two representations semantically aligned. The alignment is learned through training.

---

## 🔄 Training and Inference Workflow

### Training Phase

```text
EEG Recordings                 Text Sentences
      |                              |
      v                              v
EEG Preprocessing              BART-base Encoder
      |                              |
      v                              v
EEG Encoder                    Text Embeddings
      |                              |
      v                              |
EEG Embeddings                       |
      |                              |
      +--------------+---------------+
                     |
                     v
             Embedding Alignment
                     |
                     v
              Trained EEG Encoder
```

During training:

1. EEG recordings are preprocessed.
2. The EEG encoder generates EEG embeddings.
3. BART-base generates corresponding text embeddings.
4. The alignment objective trains the EEG encoder to produce representations closer to their corresponding text embeddings.
5. The trained EEG encoder is saved for inference.

### Inference Phase

```text
       New EEG Recording
               |
               v
       EEG Preprocessing
               |
               v
        Trained EEG Encoder
               |
               v
       EEG Embedding (768-D)
               |
               v
       Similarity Calculation
               |
               v
     Stored Text Embeddings
               |
               v
        Top-K Retrieval
               |
               v
       Retrieved Sentences
               |
               v
         LLM Integration
               |
               v
        Generated Response
```

During inference, the system uses the trained EEG encoder and previously generated text embeddings.

BART-base does not need to encode every stored sentence again for each EEG request.

---

## 🔎 Semantic Retrieval

NeuroRAG uses similarity-based retrieval to identify textual information relevant to an input EEG embedding.

### Retrieval Process

1. Generate the EEG embedding.
2. Compare it against the stored sentence embeddings.
3. Calculate cosine similarity.
4. Rank the candidate sentences by similarity.
5. Retrieve up to the top five matching sentences.

### Cosine Similarity

Cosine similarity measures the similarity between two vectors based on their direction.

\[
\text{Cosine Similarity}(A,B)=
\frac{A\cdot B}{\|A\|_2\|B\|_2}
\]

Since the embeddings are L2-normalized, cosine similarity can be calculated using their dot product.

The retrieved sentences form the evidence supplied to the LLM.

**Retrieval implementations:** FAISS was used in the research workflow, while the reported deployed retrieval path uses NumPy matrix multiplication for similarity computation.

---

## 🤖 LLM Integration

The LLM is a separate component from the EEG encoder and BART-base text encoder.

Its role is to generate a natural-language response using the retrieved textual evidence.

### Response Workflow

1. Receive the retrieved sentences.
2. Combine the relevant evidence with the user's question.
3. Send the contextualized request to an OpenAI-compatible LLM interface.
4. Generate a response grounded in the available retrieved information.
5. Return the response to the frontend.

The system also supports an evidence-only fallback when sufficient retrieval evidence is unavailable.

**Note:** The LLM generates a response from retrieved text. It does not directly decode raw EEG signals into language.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| AI Service | Python, FastAPI |
| Deep Learning | PyTorch |
| NLP / Text Encoder | Hugging Face Transformers, BART-base |
| Retrieval | Cosine Similarity, NumPy |
| Experimental Retrieval | FAISS |
| Database | MongoDB |
| Authentication | JWT, OTP-based access workflow |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

---

## 📊 Dataset and Input Specifications

The research pipeline uses the ZuCo EEG dataset, with the ZAB subject as the reproduction focus.

### Sentence-Level Data

- 700 combined sentence records were considered.
- 687 valid sentence-level EEG/text pairs were retained.
- 13 invalid records were excluded.

### EEG Characteristics

| Property | Value |
|---|---|
| EEG Channels | 105 |
| Original Sampling Rate | 500 Hz |
| Model Input Channels | 105 |
| Model Input Samples | 512 |
| Input Normalization | Per-channel Z-score |
| Final EEG Embedding | 768 dimensions |

The inference pipeline validates and preprocesses the numerical EEG input according to the trained model's expected format.

### Input Shape

The expected upload representation is:

```text
512 × 105
```

This corresponds to 512 time samples across 105 EEG channels.

A synthetic EEG demonstration file is included in the repository for testing the upload and input-processing pipeline.

**Research integrity:** Synthetic demonstration data is not real participant EEG data and must not be used for model evaluation, scientific conclusions, or claims of EEG-to-language accuracy.

---

## 🌐 Deployment Architecture

NeuroRAG uses a multi-service deployment architecture.

| Component | Deployment | Responsibility |
|---|---|---|
| Frontend | Vercel | Hosts the React application |
| Backend | Render | Hosts the Node.js/Express application |
| AI Service | FastAPI service | Provides Python-based AI functionality |

### Service Communication

```text
Browser
   |
   v
Vercel — React Frontend
   |
   | Axios / HTTP
   v
Render — Node.js + Express
   |
   | HTTP API
   v
FastAPI — Python AI Service
   |
   v
EEG Inference + Retrieval + LLM
   |
   v
FastAPI Response
   |
   v
Node.js Backend
   |
   v
React Frontend
```

The frontend uses HTTP requests to communicate with the backend. The backend forwards AI-related requests to the FastAPI service and returns the results to the frontend.

---

## 📂 Repository Structure

```text
NeuroRAG/
│
├── ai-service/
│   └── Python-based EEG inference and AI service
│
├── backend/
│   └── Node.js and Express application
│
├── frontend/
│   └── React and Vite web application
│
├── docs/
│   └── Project documentation and supporting materials
│
├── model/
│   └── Model-related resources
│
├── NeuroRAG_synthetic_105_channel_demo.npy
│
├── .gitignore
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Install the following tools:

- Git
- Node.js and npm
- Python
- MongoDB or access to a configured MongoDB database

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/NeuroRAG.git

cd NeuroRAG
```

Replace `YOUR_USERNAME` with the GitHub account that owns your copy.

### 2. Start the Frontend

```bash
cd frontend

npm install

npm run dev
```

The Vite development server typically runs at:

```text
http://localhost:5173
```

### 3. Start the Backend

Open another terminal:

```bash
cd backend

npm install
```

Configure the required environment variables using the backend's environment template.

Start the server using the start script defined in the backend's `package.json`.

### 4. Start the AI Service

Open another terminal:

```bash
cd ai-service

python -m venv venv
```

Activate the environment.

**Windows:**

```bash
venv\Scripts\activate
```

Install dependencies using the AI service's requirements file:

```bash
pip install -r requirements.txt
```

Start the FastAPI application using the actual entry point and startup command configured in the service.

For example, if the application exposes `app` in `main.py`:

```bash
uvicorn main:app --reload
```

**Note:** Verify the actual filenames, dependency files, startup scripts, model checkpoints, and environment variables in the repository before running the services.

---

## 🔐 Environment Configuration

Keep credentials and private configuration out of source control.

Depending on the service configuration, environment variables may include:

| Service | Configuration |
|---|---|
| Frontend | Backend API base URL |
| Backend | Port, MongoDB connection, JWT configuration, OTP/email settings, AI service URL |
| AI Service | Model checkpoint path, inference configuration, LLM API configuration |

Create local environment files according to the actual variable names used in the source code.

Never commit:
- API keys
- Database credentials
- JWT secrets
- Email passwords
- Private tokens
- Production secrets

---

## ⚠️ Limitations

NeuroRAG is an experimental research and engineering project.

- EEG-to-text semantic alignment is a challenging research problem.
- Similarity retrieval does not establish that an EEG signal uniquely represents a particular sentence.
- Retrieval quality depends on the learned embedding space and stored sentence collection.
- EEG recordings can vary across subjects and sessions.
- Weak or incomplete retrieval evidence can affect the generated response.
- LLM responses are not guaranteed to be factually correct.
- The application is not a clinically validated brain-reading or diagnostic system.

---

## 🔮 Future Improvements

Potential areas of future development include:

- Improving cross-subject and cross-session generalization.
- Evaluating retrieval quality on larger and more diverse datasets.
- Improving EEG representation learning.
- Introducing better retrieval confidence estimation.
- Expanding the sentence embedding collection.
- Optimizing inference speed and deployment scalability.
- Improving evidence-grounding and response evaluation.
- Enhancing the user interface and accessibility.

---

## 👩‍💻 Team and Contributions

NeuroRAG was developed collaboratively, bringing together frontend development, backend engineering, EEG representation learning, semantic retrieval, and LLM integration.

### Individual Contributions

**Frontend Development and Integration**

- Contributed to the React-based frontend.
- Worked on user-facing interface components.
- Implemented the Contact Admin section for the access-request workflow.
- Contributed to frontend API integration.
- Participated in collaborative Git and GitHub development.

### Collaborative Development Areas

The project involved contributions across:

- Frontend development.
- Backend and authentication.
- EEG preprocessing and model development.
- Text embedding and semantic retrieval.
- LLM integration.
- Deployment and system integration.

*Individual responsibilities should be attributed to the respective contributors based on their actual work.*

---

##  Acknowledgements

We acknowledge the researchers and contributors behind the ZuCo dataset, PyTorch, Hugging Face Transformers, BART, FastAPI, React, and the open-source tools used in this project.

---

## 📖 Project Summary

NeuroRAG explores a retrieval-based approach to connecting EEG representations with natural-language information.

By combining a trained EEG encoder, a frozen BART-base text encoder, semantic similarity retrieval, and LLM-based response generation, the system demonstrates an experimental end-to-end architecture for EEG-driven information retrieval.

**NeuroRAG — Exploring the intersection of Neuroscience, Deep Learning, and Natural Language Processing.**
