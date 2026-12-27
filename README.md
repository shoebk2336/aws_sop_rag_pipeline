# SPS Knowledge Assistant — Frontend

Web-based knowledge assistant interface for an AWS-powered Retrieval-Augmented Generation (RAG) pipeline backed by Amazon S3, Amazon Bedrock Knowledge Bases, AWS Lambda, and Amazon API Gateway.

> **Disclosure:** Independent portfolio project using synthetic SOP documents. This application is not an official Amazon support tool.

**Designed by: Shoeb M Khan (AWS Data engineer)**

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS v4
- Lucide React
- Fetch API

## Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root (copy from `.env.example`):

   ```env
   VITE_API_URL=https://YOUR_API_ID.execute-api.YOUR_REGION.amazonaws.com/chat
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Build for production:

   ```bash
   npm run build
   ```

## API Contract

- Request: `POST /chat` with JSON body `{ "question": "..." }`
- Success response: `{ "answer": "...", "sources": ["s3://.../filename.md"] }`
- Error response: `{ "error": "..." }`

## Security Notes

- Never place AWS access keys, secret keys, or IAM credentials in React code or `VITE_` environment variables.
- Configure API Gateway CORS to allow your frontend origin (e.g. `http://localhost:5173`) and headers `Content-Type` and `Authorization`.
- Before public deployment, protect API Gateway with a Cognito JWT authorizer and enable throttling/monitoring.
- Source documents are displayed by filename only—no public S3 download links are exposed.
