# Coding Standards

## Patient data

Verify each mock patient's species against the source information before changing the record. Patient data shown in the app must not rely on assumed species values.

## User-facing copy

Use the official product spelling `vetChiloé` in user-facing app text.

## Secrets and Firestore

Keep Firebase and API configuration in `.env` (not tracked by git); document new variables in `.env.example`. Firestore access goes through `firestore.rules`: require an authenticated user and validate every field, never `allow read, write: if true`.
