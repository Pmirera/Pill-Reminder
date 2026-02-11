# MediCare - Intelligent Medication & Health Management System

A comprehensive full-stack Next.js application that combines medication reminders, health tracking, and real-time ML-powered analysis to enhance medication adherence and overall wellness. Features role-based access control with separate dashboards for Patients, Physicians, and Administrators.

## Features

### Role-Based Access Control
- **Three User Roles**: Patient, Physician, and Administrator
- **Separate Dashboards**: Each role has a customized interface with appropriate privileges
- **Secure Authentication**: JWT-based with role-based route protection

### Patient Features
- **Prescription View**: View medications prescribed by physicians
- **Health Tracking**: Track vital signs (blood pressure, heart rate, temperature)
- **Symptom Reporting**: Report side effects and symptoms with severity ratings
- **Health Analytics**: View adherence rates and health trends
- **AI Insights**: Get personalized health recommendations

### Physician Features
- **Patient Management**: View and manage assigned patients
- **Prescription System**: Create and manage prescriptions for patients
- **Patient Analytics**: Monitor patient adherence and health metrics
- **Prescription History**: Track all prescribed medications

### Administrator Features
- **System Overview**: Monitor platform health and key metrics
- **User Management**: Activate/deactivate user accounts, search users
- **Analytics Dashboard**: View registrations, prescriptions, and activity charts
- **Reports & Exports**: Generate user reports, prescription data, and system backups
- **Audit Logging**: Track system activities

### Core Medication Management
- **Smart Medication Tracking**: View prescribed medications with dosage and frequency
- **Medication Reminders**: Optimized timing for better adherence
- **Drug Interactions Database**: Get alerts about potential medication interactions

### Health Tracking & Analytics
- **Vital Signs Monitoring**: Track blood pressure, heart rate, and temperature
- **Symptom & Side Effect Tracking**: Report and monitor side effects with severity ratings
- **Health Metrics Visualization**: Interactive charts showing 7-day health trends
- **Adherence Dashboard**: Real-time adherence rate calculations

### AI-Powered ML Analysis
- **Adherence Predictions**: ML models predict medication compliance based on patterns
- **Side Effect Analysis**: Identify correlations between medications and symptoms
- **Health Trend Analysis**: Detect patterns in vital signs over time
- **Personalized Insights**: AI-generated recommendations based on health data

## Tech Stack

- **Frontend**: React 19 with Next.js 16 (App Router)
- **Backend**: Next.js API Routes & Server Actions
- **Database**: MongoDB with Mongoose ODM
- **Styling**: Tailwind CSS with shadcn/ui components
- **ML/Analytics**: Custom algorithms for predictions and analysis
- **Authentication**: JWT-based with bcrypt password hashing
- **Icons**: Lucide React

## Architecture

```
MediCare/
├── app/
│   ├── page.tsx              # Landing page
│   ├── login/               # Login page
│   ├── register/            # Registration page
│   ├── dashboard/           # Patient dashboard
│   ├── physician/           # Physician dashboard
│   ├── admin/               # Admin dashboard
│   ├── analytics/           # Analytics page
│   ├── settings/            # User settings
│   └── api/
│       ├── auth/           # Authentication endpoints
│       │   ├── register/
│       │   ├── login/
│       │   ├── logout/
│       │   └── verify/
│       ├── prescriptions/  # Patient prescriptions
│       ├── medications/    # Patient medications
│       ├── health-metrics/ # Vitals recording
│       ├── symptoms/       # Side effect tracking
│       ├── insights/        # ML analysis
│       ├── reminders/      # Reminder management
│       ├── observations/   # Personal notes
│       ├── drug-interactions/ # Interaction checking
│       ├── compliance/    # Adherence tracking
│       ├── physician/     # Physician endpoints
│       │   ├── patients/
│       │   └── prescriptions/
│       └── admin/         # Admin endpoints
│           ├── stats/
│           └── users/
├── backend/
│   ├── lib/               # Backend utilities
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── ml.ts
│   │   ├── models.ts
│   │   ├── mongodb.ts
│   │   └── utils.ts
│   └── app/              # Backend API routes (mirror structure)
├── frontend/
│   ├── components/       # Reusable UI components
│   │   ├── ui/           # shadcn/ui components
│   │   ├── AdherenceChart.tsx
│   │   ├── DashboardHeader.tsx
│   │   ├── DrugInteractions.tsx
│   │   ├── HealthAnalytics.tsx
│   │   ├── HealthMetricsForm.tsx
│   │   ├── InsightsCard.tsx
│   │   ├── MedicationForm.tsx
│   │   ├── MedicationsList.tsx
│   │   ├── NotificationBell.tsx
│   │   ├── ObservationsNotes.tsx
│   │   ├── RemindersManager.tsx
│   │   └── SymptomsTracker.tsx
│   ├── hooks/            # Custom React hooks
│   └── styles/           # Global styles
└── lib/                  # Shared utilities
    ├── auth.ts
    ├── db.ts
    ├── ml.ts
    ├── models.ts
    ├── mongodb.ts
    └── utils.ts
```

## Database Schema (MongoDB)

The system uses the following MongoDB collections:
- **users**: User accounts with roles (patient/physician/admin), encrypted passwords
- **prescriptions**: Physician-prescribed medications for patients
- **medications**: Patient medication records
- **reminders**: Medication reminders with custom timing
- **compliance_tracking**: Adherence records
- **health_metrics**: Vital signs and measurements
- **symptoms**: Side effects and symptoms with severity
- **observations**: Personal notes and experiences

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB database (local or Atlas)
- Environment variables configured

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd Pill_Reminder_System
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
Create `.env.local` files in both root and backend directories:

Root `.env.local`:
```
MONGODB_URI=mongodb://localhost:27017/medicare
JWT_SECRET=your-secret-key-min-32-chars
```

Backend `.env.local`:
```
MONGODB_URI=mongodb://localhost:27017/medicare
JWT_SECRET=your-secret-key-min-32-chars
```

4. **Start the development server**
```bash
npm run dev
```

5. **Open in browser**
Navigate to `http://localhost:3000`

## Key Features Walkthrough

### Registration
- Create account with role selection: Patient, Physician, or Admin

### Patient Dashboard
- View prescribed medications (view only - cannot add medications)
- Track health metrics (blood pressure, heart rate, temperature)
- Report symptoms and side effects
- View adherence rates and AI insights
- Access health analytics

### Physician Dashboard
- View assigned patients
- Create prescriptions for patients
- Monitor patient adherence
- Access patient health records

### Admin Dashboard
- **Overview**: System stats, patient/physician counts, prescription metrics
- **Analytics**: Registration trends, prescription activity, role distribution
- **Users**: Search, view, activate/deactivate user accounts
- **Reports**: Generate user reports, prescription data, system backups

## Color Scheme

The app features a modern violet/indigo color palette:
- **Primary**: Violet (#8B5CF6)
- **Secondary**: Indigo (#6366F1)
- **Background**: Light gradient (gray/white/violet)
- **Text**: Dark slate (#1F2937)
- **Success**: Green/Emerald
- **Warning**: Amber/Orange
- **Error**: Red/Rose

## Security Features

- **Password Hashing**: bcrypt with 10 salt rounds
- **Session Management**: HTTP-only secure cookies
- **JWT Authentication**: Role-based tokens
- **Input Validation**: Server-side validation on all inputs
- **Role-Based Access Control**: Protected routes per user role
- **MongoDB Injection Prevention**: Mongoose sanitization

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account (with role)
- `POST /api/auth/login` - User login
- `GET /api/auth/logout` - User logout
- `GET /api/auth/verify` - Verify session and get user info

### Prescriptions
- `GET /api/prescriptions` - Get patient prescriptions
- `POST /api/prescriptions` - Create prescription (physician only)

### Medications
- `GET /api/medications` - List user medications
- `POST /api/medications` - Add medication

### Health Metrics
- `GET /api/health-metrics` - Get vital signs history
- `POST /api/health-metrics` - Record new vitals

### Symptoms
- `GET /api/symptoms` - Get symptom history
- `POST /api/symptoms` - Report new symptom

### Analysis
- `GET /api/insights` - Get ML-powered health insights
- `GET /api/drug-interactions` - Check medication interactions

### Physician
- `GET /api/physician/patients` - Get assigned patients
- `GET /api/physician/prescriptions` - Get prescriptions by physician

### Admin
- `GET /api/admin/stats` - Get system statistics
- `GET /api/admin/users` - List/search users
- `PATCH /api/admin/users` - Update user status

## ML Analysis Algorithms

### Adherence Prediction
- Analyzes compliance history
- Generates percentage-based prediction
- Accounts for recent trends

### Side Effect Analysis
- Groups symptoms by medication
- Calculates average severity
- Identifies risk levels (Low/Medium/High)

### Health Trends
- Aggregates metrics by day
- Calculates moving averages
- Identifies concerning patterns

## Notifications

The system provides:
- **In-App Notifications**: Medication reminders and health alerts
- **AI Insights**: Real-time health recommendations
- **Quiet Hours**: Configurable notification preferences

## Future Enhancements

- Integration with wearable devices
- SMS reminders for important doses
- Family/caregiver sharing features
- Advanced ML models for health prediction
- Integration with healthcare providers
- Medication cost tracking
- Insurance coverage optimization

## Support

For issues or questions, please create an issue in the repository.

## License

MIT License - See LICENSE file for details.

---

**Disclaimer**: MediCare is a wellness tracking tool and should not replace professional medical advice. Always consult with your healthcare provider regarding medications and health decisions.
