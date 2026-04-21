# NeuroMed AI: Multimodal Medical Diagnosis Platform

NeuroMed AI is a highly accurate, production-ready multimodal AI Medical Diagnosis Web Application. It detects and analyzes Brain Tumors (MRI scans), Melanoma (skin images), Diabetic Retinopathy (retinal fundus images), and Pneumonia (chest X-rays) utilizing state-of-the-art multimodal AI through Google's Gemini models.

## AI Model Design
- **Core Engine:** Gemini 3.1 Pro Preview (Multimodal Zero-Shot / Few-Shot visual analysis).
- **Techniques Used:** Highly structured prompting with disease-matched analytical chains.
- **Multimodal Fusion:** Supports both image inputs and dynamic clinical notes/symptoms for correlated analysis and contextual confidence adjustment.
- **Explainability:** Returns structured reasoning output, identifying key pathological features seen in scans.

## System Architecture

- **Frontend:** React + Vite, built with modern tailwind-based components (Shadcn/ui).
- **Backend/Storage:** Firebase (Authentication, Firestore Database, and robust Security Rules).
- **AI Middleware:** @google/genai SDK (client-side proxy via AI Studio server environment).
- **Microservice Structure:** Designed with loosely coupled React Hooks and Contexts to be easily detached to a standalone microservice if scaled in the future.

## Datasets Strategy (Training Context for the chosen model)
We rely on Gemini's vast pre-trained understanding which has ingested medical literature and standard datasets:
- **Brain Tumor MRI**: Correlated with BraTS structure.
- **Melanoma**: Derived from ISIC dataset patterns.
- **Diabetic Retinopathy**: APTOS 2019 patterns severity scoring (0-4).
- **Pneumonia**: Classifies opacities similar to the RSNA Chest X-ray Challenge.

## Application Features
1. **Clinical Authentication:** Secure, JWT-based Firebase Auth.
2. **Medical Dashboard:** Modular layout containing Model switches and patient inputs.
3. **Multimodal Uploader:** Processes imagery natively with clinical text.
4. **Result Matrix:** Returns probability/confidence, categorical severity, detailed reasoning steps, and required medical disclaimers.
5. **Patient Record History:** Securely saves inferences to Firestore subcollections for auditing.

## Setup & Deployment
Run this inside AI Studio:
1. It is automatically initialized with Vite and React.
2. Dependencies are controlled via `package.json`.
3. Hosted on `APP_URL` natively inside AI Studio.

*IMPORTANT: This AI system provides computational insights based on patterns and must NOT be used as a replacement for certified medical professionals.*
