# MediMate AI - Database ERD & Schema Documentation

This document describes the schema design and entity relationships for the **MediMate AI** database.

## Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USER ||--o{ MEDICINE : "manages"
    USER ||--o{ PRESCRIPTION : "uploads"
    USER ||--o{ CAREGIVER : "has caregivers"
    USER ||--o{ CAREGIVER : "is caregiver for"
    
    MEDICINE ||--o{ REMINDER : "has schedules"
    MEDICINE ||--o{ MEDICATION_HISTORY : "tracks logs"

    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        string phone
        datetime createdAt
        datetime updatedAt
    }

    MEDICINE {
        string id PK
        string userId FK
        string medicineName
        string dosage
        string frequency
        datetime startDate
        datetime endDate
        string instructions
        int stockCount
        int lowStockAlert
        datetime createdAt
    }

    REMINDER {
        string id PK
        string medicineId FK
        string reminderTime
        boolean isActive
    }

    MEDICATION_HISTORY {
        string id PK
        string medicineId FK
        datetime takenTime
        string status
    }

    PRESCRIPTION {
        string id PK
        string userId FK
        string imageUrl
        string extractedText
        datetime scannedAt
    }

    CAREGIVER {
        string id PK
        string patientId FK
        string caregiverId FK
        string status
    }
```

## Schema Explanations

### `User` Table
- Stores the basic profile details of patients, caregivers, and medical representatives.
- Unique index on `email` to prevent duplicate registrations.

### `Medicine` Table
- Contains individual medications added by users.
- Stores metadata like `dosage` (e.g. "1 pill", "10ml"), `frequency` (e.g. "Daily", "Weekly"), schedule boundaries (`startDate`, `endDate`), and refill inventory trackers (`stockCount`, `lowStockAlert`).
- Foreign key `userId` references `User.id` with a cascading delete (if a user deletes their account, all their medicines are cleaned up).

### `Reminder` Table
- Captures the specific times of day that a patient should take a medicine (e.g. "08:00", "20:00").
- A single medicine can have multiple reminders (e.g. twice daily).

### `MedicationHistory` Table
- Tracks logs for daily intake compliance.
- The `status` field supports:
  - `TAKEN`: Patient marked the medication as successfully ingested.
  - `SKIPPED`: Patient manually skipped the dose (usually adding an instruction or note).
  - `MISSED`: Auto-flagged if the reminder time passed without any user response.

### `Prescription` Table
- Retains records of scanned doctor prescriptions.
- `imageUrl` refers to local or cloud-stored image.
- `extractedText` houses the raw text output parsed by Tesseract.js.

### `Caregiver` Table
- Maps patient-caregiver links.
- Set up as a self-referential many-to-many link on the `User` table (both patients and caregivers are system users).
- `status` manages permission confirmation state (`PENDING`, `ACCEPTED`, `REJECTED`).
