## Event Registration – ER Diagram

```mermaid
erDiagram
    EVENTS {
        int id PK
        varchar name
        date date
        varchar location
    }

    PARTICIPANTS {
        int id PK
        varchar fullname
        varchar email
    }

    REGISTRATIONS {
        int id PK
        int event_id FK
        int participant_id FK
    }

    EVENTS ||--o{ REGISTRATIONS : has
    PARTICIPANTS ||--o{ REGISTRATIONS : has
```


