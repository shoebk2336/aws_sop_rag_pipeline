# AWS SPS RAG Platform

An AWS-based Retrieval-Augmented Generation (RAG) knowledge assistant for document-driven Seller Partner Support scenarios. The application combines a React chatbot frontend with Amazon Bedrock, AWS Lambda, Amazon API Gateway and Amazon DynamoDB to retrieve relevant Standard Operating Procedures (SOPs), generate contextual responses and manage conversation history.

**Designed by: Shoeb M Khan (AWS Data engineer)**

> Independent portfolio project using original, synthetic SPS-style SOP documents. This is not an official Amazon support application, and the documents do not contain confidential Amazon material.

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Frontend Application](#frontend-application)
- [Backend RAG Pipeline](#backend-rag-pipeline)
- [Chat History and DynamoDB](#chat-history-and-dynamodb)
- [API Reference](#api-reference)
- [Repository Structure](#repository-structure)
- [Setup and Configuration](#setup-and-configuration)
- [Testing](#testing)
- [Trial Environment and Data Handling](#trial-environment-and-data-handling)

## Project Overview

Support associates often need to locate the correct procedure across multiple documents before investigating a case. Traditional keyword searches can require substantial manual reading, especially when an issue involves several related procedures.

The SPS Knowledge Assistant provides a conversational interface for querying a synthetic SOP knowledge base. Relevant document chunks are retrieved using semantic similarity and supplied to a foundation model as context for response generation.

The architecture separates the application interface, API routing, retrieval, generation and conversation persistence, allowing each component to fulfill a distinct responsibility.

### Application capabilities

- Natural-language questions against the SOP knowledge base.
- Document-grounded responses using Amazon Bedrock.
- Retrieved source document references alongside answers.
- A responsive React chatbot with conversation-oriented interaction.
- DynamoDB-based question-and-answer persistence and history retrieval.
- A conversation sidebar interface for opening, listing and deleting chats through the configured backend routes.

## Architecture

![End-to-end AWS RAG architecture](architecture/rag_architecture.png)

| Component | Responsibility |
| --- | --- |
| React frontend | Collects user questions, displays responses and manages the chat interface |
| Amazon API Gateway | Exposes HTTP API routes and invokes the corresponding Lambda integration |
| AWS Lambda | Coordinates retrieval, response generation and chat history operations |
| Amazon S3 | Stores the synthetic SOP source documents |
| Amazon Bedrock Knowledge Bases | Ingests documents and retrieves relevant chunks |
| Embedding model | Converts document chunks and queries into vector representations |
| Configured vector store | Stores embeddings and supports similarity search |
| Amazon Bedrock foundation model | Generates answers using retrieved document context |
| Amazon DynamoDB | Persists questions, answers, source references and conversation identifiers |
| Amazon CloudWatch | Provides Lambda execution logs for monitoring and troubleshooting |

Additional architecture diagrams:

- [Document ingestion pipeline](architecture/ingestion_pipeline.png)
- [Retrieval and generation pipeline](architecture/retrieval_pipeline.png)
- [Chat history flow](architecture/chat_history_flow.png)

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| API | Amazon API Gateway HTTP API |
| Serverless backend | AWS Lambda, Python, Boto3 |
| Document storage | Amazon S3 |
| Retrieval | Amazon Bedrock Knowledge Bases |
| Generative AI | Amazon Bedrock Converse API |
| Vector search | Knowledge Base configured vector store |
| Conversation storage | Amazon DynamoDB |
| Operational logs | Amazon CloudWatch |
| Version control | Git and GitHub |

The configured embedding model, generation model and vector store are selected in the AWS environment rather than hardcoded into the frontend.

## Frontend Application

The **SPS Knowledge Assistant** provides a clean, responsive chat interface with a consistent enterprise design.

The frontend application is responsible for:

- Accepting and validating questions.
- Sending a question and conversation ID to API Gateway.
- Showing the response and its retrieved source references.
- Providing suggested questions and a New Chat action.
- Displaying conversation history through the history API.
- Handling loading, empty, network-error and retry states.

Each conversation is assigned a unique `chat_id`. Subsequent messages in the same conversation reuse that ID. The frontend communicates with AWS only through its configured HTTP API; database and model operations remain in the backend.

The chat interface displays the credit:

**Designed by: Shoeb M Khan (AWS Data engineer)**

## Backend RAG Pipeline

### 1. Document ingestion

The knowledge base is populated using ten original Markdown SOPs stored in Amazon S3.

```mermaid
flowchart LR
    A["Synthetic SOP files"] --> B["Amazon S3"]
    B --> C["Bedrock Knowledge Base sync"]
    C --> D["Document parsing and chunking"]
    D --> E["Embedding model"]
    E --> F["Configured vector store"]
```

In the trial configuration, data-source synchronization is initiated through the Bedrock Knowledge Base. Bedrock manages the configured parsing, chunking, embedding and indexing operations.

The document dataset covers:

| SOP ID | Subject |
| --- | --- |
| 001 | FBA inbound shipment discrepancy |
| 002 | FBA stranded inventory |
| 003 | Catalog listing attribute correction |
| 004 | Offer pricing and buyability |
| 005 | Brand Registry and trademark review |
| 006 | Customer return and refund discrepancy |
| 007 | Settlement and disbursement investigation |
| 008 | Merchant-fulfilled order shipping issue |
| 009 | Seller account verification and access |
| 010 | Case escalation and closure quality |

### 2. Retrieval and generation

```mermaid
sequenceDiagram
    participant U as React frontend
    participant A as API Gateway
    participant L as Chat Lambda
    participant K as Bedrock Knowledge Base
    participant M as Bedrock LLM
    participant D as DynamoDB

    U->>A: POST /chat (question, chat_id)
    A->>L: Invoke function
    L->>K: Retrieve relevant SOP chunks
    K-->>L: Retrieved text and source metadata
    L->>M: Converse (question + context)
    M-->>L: Generated answer
    L->>D: PutItem (question, answer, sources)
    D-->>L: Write result
    L-->>A: JSON response
    A-->>U: Answer and sources
```

The chat Lambda:

1. Validates the question and conversation identifier.
2. Calls `bedrock-agent-runtime.retrieve()` using the configured Knowledge Base ID.
3. Selects up to five retrieved text chunks for the generation prompt.
4. Calls `bedrock-runtime.converse()` with the configured generation model.
5. Extracts the answer and retrieved S3 source references.
6. Stores the conversation turn in DynamoDB before returning a successful response.
7. Returns the answer, sources and message metadata as JSON.

When no relevant chunks are returned, the function responds that information was not found in the SOPs. Retrieved source references identify the documents used for retrieval; they are not automatically verified sentence-level citations.

## Chat History and DynamoDB

The database stores each question-and-answer pair as a conversation turn.

| Table configuration | Value |
| --- | --- |
| Table name | `sps_rag_chat_history` |
| Partition key | `user_id` (String) |
| Sort key | `message_key` (String) |
| Sort key format | `{chat_id}#{timestamp}#{message_id}` |

### Example item

```json
{
  "user_id": "test-user-001",
  "message_key": "C001#2026-12-28T10:00:00+00:00#M001",
  "chat_id": "C001",
  "message_id": "M001",
  "question": "How should I resolve stranded inventory?",
  "answer": "Review the blocking reason and follow the synthetic SOP.",
  "sources": [
    "s3://example-bucket/raw/sops/02_FBA_Stranded_Inventory.md"
  ],
  "created_at": "2026-12-28T10:00:00+00:00"
}
```

### Lambda responsibilities

| Function | Responsibility |
| --- | --- |
| Chat Lambda | Retrieves SOP chunks, generates the answer and writes the conversation turn using `PutItem` |
| History Lambda | Retrieves conversation-specific rows using DynamoDB `Query` and handles other history operations through its configured routes |

The history function queries the partition key and conversation-specific sort-key prefix so that stored turns can be returned in chronological order.

Saved chat history restores previous messages in the frontend. The current question-only model request does not automatically provide the LLM with previous conversation context.

## API Reference

Base URL:

```text
https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com
```

Include the deployment stage in the base URL if the API uses a named stage.

### Frontend API contract

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/chat` | Generate an SOP-grounded answer and persist the turn |
| GET | `/history/{chat_id}` | Retrieve one conversation |
| GET | `/chats` | List conversations for the chat sidebar |
| DELETE | `/chats/{chat_id}` | Delete a conversation and associated messages |

Each route requires its corresponding Lambda integration and compatible response payload. The table documents the frontend contract; configure the routes that are available in the running trial.

### POST /chat

Request:

```json
{
  "chat_id": "C001",
  "question": "How should I investigate an FBA shipment discrepancy?"
}
```

Illustrative response:

```json
{
  "chat_id": "C001",
  "message_id": "M001",
  "answer": "Compare the planned and received quantities, review shipment status, and validate packing and delivery evidence.",
  "sources": [
    "s3://example-bucket/raw/sops/01_FBA_Inbound_Shipment_Discrepancy.md"
  ],
  "created_at": "2026-12-28T10:00:00+00:00"
}
```

### GET /history/{chat_id}

Illustrative response:

```json
{
  "chat_id": "C001",
  "messages": [
    {
      "id": "M001-user",
      "role": "user",
      "content": "How should I investigate an FBA shipment discrepancy?"
    },
    {
      "id": "M001-assistant",
      "role": "assistant",
      "content": "Compare the planned and received quantities and validate supporting evidence.",
      "sources": [
        "s3://example-bucket/raw/sops/01_FBA_Inbound_Shipment_Discrepancy.md"
      ]
    }
  ],
  "next_token": null
}
```

The Lambda history response can transform DynamoDB turn records into the user/assistant message format required by the frontend.

### GET /chats

Illustrative response:

```json
{
  "chats": [
    {
      "chat_id": "C001",
      "title": "FBA shipment discrepancy",
      "updated_at": "2026-12-28T10:00:00+00:00"
    }
  ],
  "next_token": null
}
```

### DELETE /chats/{chat_id}

A successful deletion returns HTTP `204 No Content` or a compatible JSON success response. The frontend removes the conversation only after backend confirmation.

## Repository Structure

```text
aws-sps-rag-platform/
├── frontend/                  # React application
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env.example
├── backend/                   # Python Lambda code
│   └── lambda/
│       ├── chat/
│       └── chat_history/
├── infrastructure/            # AWS resource configurations and policies
├── architecture/
│   ├── rag_architecture.png
│   ├── ingestion_pipeline.png
│   ├── retrieval_pipeline.png
│   └── chat_history_flow.png
├── data/
│   └── synthetic_sops/         # 10 fictional SOP files
├── tests/
├── docs/
├── .gitignore
└── README.md
```

Directory and Lambda filenames should correspond to the files in the repository. No AWS secret keys, private environment files or real account history belong in version control.

## Setup and Configuration

### Prerequisites

- AWS account with permissions to configure the project services.
- Access to a supported Bedrock embedding model and generation model.
- Node.js and npm.
- Python runtime compatible with the Lambda deployment.
- Git.

### A. Configure the AWS backend

1. Create an S3 bucket and upload the ten synthetic SOP files.
2. Create a Bedrock Knowledge Base using the S3 data source, selected embedding model and vector store.
3. Synchronize the data source and test retrieval.
4. Create the DynamoDB table `sps_rag_chat_history` with String keys `user_id` and `message_key`.
5. Deploy the chat and history Lambda code from the repository.
6. Configure the chat Lambda environment variables:

   | Variable | Value |
   | --- | --- |
   | `KB_ID` | Bedrock Knowledge Base ID |
   | `MODEL_ID` | Supported generation model ID or inference profile ID |

   Keep the Lambda and DynamoDB resource locations consistent with the configured AWS environment.

7. Grant the Lambda execution roles only their necessary permissions:

   | Role | Required capabilities |
   | --- | --- |
   | Chat Lambda | `bedrock:Retrieve`, `bedrock:InvokeModel`, `dynamodb:PutItem`, CloudWatch logging |
   | History Lambda | `dynamodb:Query`, `dynamodb:DeleteItem` for configured delete operations, CloudWatch logging |

   Scope actions to the actual resource ARNs and configured model resources.

8. Create an API Gateway HTTP API, register the routes and attach the correct Lambda integrations using payload format 2.0.
9. Configure CORS for the actual frontend origins, GET, POST and DELETE methods, and required request headers.
10. Note the API base invoke URL, including the stage if applicable.

### B. Run the frontend locally

Clone the repository, then open the frontend directory:

```bash
cd aws-sps-rag-platform/frontend
npm install
```

Create a local configuration file named `.env.local`:

```env
VITE_API_BASE_URL=https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com
```

Set the base URL without appending `/chat` when the frontend API service appends the route. If the existing code reads a different Vite environment key, use the exact key expected by that code.

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

The Vite production build is generated in `frontend/dist/`. A static hosting deployment uses the frontend directory as its application root and the production API base URL as a build-time environment variable. API Gateway CORS must include the deployed website's actual origin.

### C. Test the chat Lambda

Example direct Lambda console test event for the isolated trial configuration:

```json
{
  "body": "{\"chat_id\":\"C001\",\"question\":\"How should I resolve stranded inventory?\"}"
}
```

The trial handler uses the fixed test user configured in the backend. Verify the Lambda execution response, CloudWatch logs, and DynamoDB table item after a successful invocation.

## Testing

Example queries for verifying the synthetic SOP retrieval:

| Question | Expected source |
| --- | --- |
| How should I investigate a missing FBA shipment quantity? | SOP 001 |
| What should I do with stranded inventory after an accepted correction? | SOP 002 |
| When should I escalate a catalog attribute correction? | SOP 003 |
| What information is needed for a trademark correction? | SOP 005 |
| How should I handle a return quantity and refund discrepancy? | SOP 006 |
| What is the procedure for an accepted shipping confirmation that has not updated? | SOP 008 |

Functional verification covers API responses, correct SOP retrieval, source references, insufficient-context responses, DynamoDB writes, conversation reloads and error handling. Values in the sample procedures are fictional exercise values, not actual Amazon policies.

## Trial Environment and Data Handling

This repository documents a synthetic-data trial application. The trial backend uses a shared demo identity rather than production user authentication. Its conversation storage is not intended for public multi-user access or real seller information.

- Amazon S3 document access remains within the AWS backend.
- AWS credentials must never be committed or exposed to the browser.
- Do not store real customer, seller or confidential business data in the trial history.
- The frontend communicates with the backend through the configured API Gateway endpoint.
- CloudWatch logs and DynamoDB records can be inspected in the authorized AWS environment.

---

**Designed by: Shoeb M Khan (AWS Data engineer)**
