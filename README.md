# MediCare - Intelligent Medication & Health Management System

A comprehensive full-stack Next.js application that combines medication reminders, health tracking, and real-time ML-powered analysis to enhance medication adherence and overall wellness.

## Features

### Core Medication Management
- **Smart Medication Tracking**: Add, organize, and manage multiple medications with dosage, frequency, and notes
- **Medication Reminders**: Set custom reminders with day-of-week scheduling and optimized timing
- **Compliance Logging**: Record when medications are taken or skipped with detailed timestamps
- **Drug Interactions Database**: Get alerts about potential medication interactions

### Health Tracking & Analytics
- **Vital Signs Monitoring**: Track blood pressure, heart rate, and temperature
- **Symptom & Side Effect Tracking**: Report and monitor side effects with severity ratings
- **Health Metrics Visualization**: Interactive charts showing 7-day health trends
- **Personal Observations**: Add detailed notes about how medications affect you
- **Adherence Dashboard**: Real-time adherence rate calculations and visual analytics

### AI-Powered ML Analysis
- **Adherence Predictions**: ML models predict medication compliance based on historical patterns
- **Side Effect Analysis**: Identify correlations between medications and symptoms
- **Health Trend Analysis**: Detect patterns in vital signs over time
- **Personalized Insights**: Get AI-generated recommendations based on your health data
- **Interaction Warnings**: Automatic detection of potential drug interactions

### User Experience
- **Beautiful Interactive Dashboard**: Eye-catching gradient colors and modern UI
- **Real-time Notifications**: Medication reminders and health alerts
- **Analytics Dashboard**: Comprehensive health metrics and compliance reports
- **Settings & Preferences**: Customize notification preferences and quiet hours
- **Responsive Design**: Mobile-first design that works on all devices

## Tech Stack

- **Frontend**: React 19 with Next.js 16 (App Router)
- **Backend**: Next.js API Routes & Server Actions
- **Database**: PostgreSQL via Neon
- **Styling**: Tailwind CSS with shadcn/ui components
- **ML/Analytics**: Custom algorithms for predictions and analysis
- **Authentication**: JWT-based with bcrypt password hashing
- **Charting**: Recharts for data visualization

## Architecture

```
MediCare/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── dashboard/          # Main dashboard
│   ├── analytics/          # Detailed analytics page
│   ├── settings/           # User settings
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── medications/   # Medication CRUD
│   │   ├── compliance/    # Adherence tracking
│   │   ├── health-metrics/ # Vitals recording
│   │   ├── symptoms/      # Side effect tracking
│   │   ├── insights/      # ML analysis
│   │   ├── reminders/     # Reminder management
│   │   ├── observations/  # Personal notes
│   │   └── drug-interactions/ # Interaction checking
│   └── layout.tsx
├── components/
│   ├── DashboardHeader.tsx
│   ├── MedicationForm.tsx
│   ├── MedicationsList.tsx
│   ├── HealthMetricsForm.tsx
│   ├── HealthAnalytics.tsx
│   ├── AdherenceChart.tsx
│   ├── InsightsCard.tsx
│   ├── SymptomsTracker.tsx
│   ├── RemindersManager.tsx
│   ├── ObservationsNotes.tsx
│   ├── DrugInteractions.tsx
│   └── NotificationBell.tsx
└── lib/
    ├── db.ts      # Database queries
    ├── auth.ts    # Authentication utilities
    └── ml.ts      # ML analysis algorithms
```

## Database Schema

The system uses the following PostgreSQL tables:
- **users**: User accounts with encrypted passwords
- **medications**: User medications with dosage and frequency
- **reminders**: Medication reminders with custom timing
- **compliance_tracking**: Adherence records
- **health_metrics**: Vital signs and measurements
- **symptoms**: Side effects and symptoms with severity
- **observations**: Personal notes and experiences
- **drug_interactions**: Known medication interactions
- **ml_predictions**: Stored ML analysis results

## Getting Started

### Prerequisites
- Node.js 18+
- Neon PostgreSQL database
- Environment variables configured

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd medicareapp
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
Create a `.env.local` file:
```
DATABASE_URL=postgresql://[user]:[password]@[host]/[database]
JWT_SECRET=your-secret-key-min-32-chars
```

4. **Run database migrations**
```bash
npm run db:setup
```

5. **Start the development server**
```bash
npm run dev
```

6. **Open in browser**
Navigate to `http://localhost:3000`

## Key Features Walkthrough

### Dashboard
- View active medications at a glance
- See daily check-in status
- Access AI health insights
- Quick add medications and health metrics
- Navigate to detailed analytics

### Medication Management
- Add medications with full details
- Set custom reminders with day-of-week selection
- Record medication compliance (taken/skipped)
- View medication history

### Health Tracking
- Record vital signs (BP, heart rate, temperature)
- Track symptoms and side effects with severity
- Add personal observations and notes
- View health trends over time

### Analytics
- Adherence rate calculations and trends
- Side effect frequency and severity monitoring
- Health metric visualizations
- ML-powered insights and recommendations

### AI Insights
- Adherence prediction scores
- Side effect risk assessment
- Health trend analysis
- Personalized medication recommendations

## Color Scheme

The app features a vibrant, modern color palette:
- **Primary**: Hot pink (#FF6B9D)
- **Secondary**: Purple/Blue (#6366F1)
- **Accent**: Golden yellow (#FBBF24)
- **Background**: Off-white (#F9FAFB)
- **Text**: Dark slate (#1F2937)

## Security Features

- **Password Hashing**: bcrypt with 10 salt rounds
- **Session Management**: HTTP-only secure cookies
- **JWT Authentication**: 30-day expiration
- **Input Validation**: Server-side validation on all inputs
- **SQL Injection Prevention**: Parameterized queries via Neon
- **CORS Protection**: Proper headers and origin checking

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Medications
- `GET /api/medications` - List user medications
- `POST /api/medications` - Add new medication

### Compliance
- `GET /api/compliance` - Get adherence stats
- `POST /api/compliance` - Record medication taken/skipped

### Health Metrics
- `GET /api/health-metrics` - Get vital signs history
- `POST /api/health-metrics` - Record new vitals

### Analysis
- `GET /api/insights` - Get ML-powered health insights
- `GET /api/drug-interactions` - Check medication interactions

## ML Analysis Algorithms

### Adherence Prediction
- Analyzes 90-day compliance history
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

### Drug Interactions
- Cross-references medication database
- Provides severity levels
- Includes detailed descriptions

## Notifications

The system provides:
- **Push Notifications**: Medication reminders and health alerts
- **In-App Notifications**: Real-time health insights
- **Email Summaries**: Optional daily medication summaries
- **Quiet Hours**: Customizable notification pause periods

## Future Enhancements

- Integration with wearable devices
- SMS reminders for important doses
- Family/caregiver sharing features
- Advanced ML models for health prediction
- Integration with healthcare providers
- Medication cost tracking
- Insurance coverage optimization

## Support

For issues or questions, please create an issue in the repository or contact support.

## License

MIT License - See LICENSE file for details

---

**Disclaimer**: MediCare is a wellness tracking tool and should not replace professional medical advice. Always consult with your healthcare provider regarding medications and health decisions.
