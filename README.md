
<div align="center">

# G L A S S &nbsp; L E D G E R

**Financial clarity. Intelligent spending. Effortless control.**

An AI-powered personal finance experience that goes beyond expense tracking — helping you understand your habits, adapt your budget, and make smarter financial decisions.

<br>

![React](https://img.shields.io/badge/React_19-101010?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-101010?style=for-the-badge&logo=typescript&logoColor=3178C6)
![Gemini](https://img.shields.io/badge/Google_Gemini-101010?style=for-the-badge&logo=googlegemini&logoColor=8E75B2)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-101010?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)
![Vite](https://img.shields.io/badge/Vite-101010?style=for-the-badge&logo=vite&logoColor=646CFF)

<br>

![Features](https://img.shields.io/badge/Core_Features-13-818CF8?style=flat-square)
![AI](https://img.shields.io/badge/Intelligence-Multimodal-34D399?style=flat-square)
![Design](https://img.shields.io/badge/Design-Glassmorphism-F472B6?style=flat-square)

<br>

[Overview](#overview) · [Features](#features) · [Technology](#technology-stack) · [Architecture](#architecture) · [Getting Started](#getting-started)

</div>

---

## Overview

**Glass Ledger** is an intelligent personal finance management application that combines multimodal generative AI, adaptive daily budgeting, behavioral spending analytics, and interactive financial visualizations within a refined glassmorphism interface.

From recording expenses through natural conversations to dynamically adjusting daily spending allowances, Glass Ledger is designed to make financial management more intuitive, proactive, and personal.

Traditional expense trackers tell you where your money went.

**Glass Ledger helps you understand where it should go next.**

> Track intelligently. Spend intentionally. Live financially aware.

---

## At a Glance

| Capability | Experience |
| :--- | :--- |
| Adaptive Budgeting | Know exactly how much you can afford to spend today |
| Multimodal AI | Record expenses through text, voice, receipts and SMS |
| Financial Assistant | Conversational intelligence powered by Gemini |
| Behavioral Analytics | Understand which purchases were genuinely worthwhile |
| What-If Simulation | Explore the financial impact of changing your habits |
| Financial Spaces | Separate college, home, personal and custom expenses |
| Cashflow Intelligence | Visually understand where your money goes |
| Global Spending | Manage expenses across multiple currencies |

---

## Features

### 01 — Adaptive Daily Budgeting

**A budget that adapts to your life, not the other way around.**

Glass Ledger introduces a dynamic daily budgeting engine that distributes your available funds across a chosen period and continuously recalculates spending allowances based on actual expenses.

Instead of imposing a fixed daily limit, the system adjusts to your financial behavior.

#### Core Capabilities

- **Flexible Budget Periods** — Choose a total budget, start date, end date, or number of days.
- **Quick Duration Presets** — Create 7-day, 14-day, 30-day, or end-of-month budgets.
- **Dynamic Daily Allowance** — Automatically calculate an affordable daily spending limit.
- **Adaptive Savings** — Redistribute unused funds across the remaining days.
- **Overspending Compensation** — Reduce future daily allowances when spending exceeds the current limit.
- **Instant Recalculation** — Reflect new expenses and changes in the budget.
- **Budget Top-Ups** — Add additional funds without restarting the budget cycle.
- **Space-Specific Budgets** — Maintain independent spending plans for different financial spaces or across all spaces.
- **Live Budget Preview** — Preview the daily allowance before activating a plan.
- **Visual Progress Tracking** — Monitor today's spending, remaining funds, original spending pace, and upcoming allowances.
- **Overspending Alerts** — Receive immediate feedback when a newly recorded expense exceeds the daily allowance.
- **Budget Lifecycle Management** — Manage upcoming, active, and completed budget periods.

#### How It Works

Imagine setting aside ₹15,000 for 30 days.

Your initial daily spending allowance is ₹500.

| Scenario | Remaining Funds | Daily Allowance |
| :--- | ---: | ---: |
| Initial budget | ₹15,000 | ₹500.00 |
| Spend ₹300 on Day 1 | ₹14,700 | ₹506.90 from Day 2 |
| Spend ₹800 instead on Day 1 | ₹14,200 | ₹489.66 from Day 2 |
| Spend nothing on Day 1 | ₹15,000 | ₹517.24 from Day 2 |

Each scenario demonstrates an independent spending decision on the first day.

The core budgeting principle is:

**Future Daily Allowance = Remaining Budget / Remaining Future Days**

Today's available balance is calculated separately, ensuring users can see how much they have left to spend today without confusing it with tomorrow's recalculated allowance.

The calculation engine also accounts for expenses within the selected budget period, including future-dated transactions.

> Know what you can spend before you spend it.

---

### 02 — Multimodal AI Expense Logging

Capture expenses naturally without filling out lengthy forms.

- **Voice Logging** — Speak naturally to record an expense.
- **Receipt Scanning** — Extract transaction details from receipt images.
- **Natural Language Input** — Convert everyday sentences into structured expenses.
- **SMS Parsing** — Extract transaction information from pasted payment messages.
- **Intelligent Categorization** — Automatically identify suitable expense categories.
- **Manual Entry** — Maintain complete control over transaction details.

Example:

```text
"I spent ₹450 on dinner yesterday."
```

Gemini interprets the input and extracts relevant financial information for expense recording.

---

### 03 — Personal AI Financial Assistant

A conversational financial companion powered by Google Gemini.

Interact with your financial data using natural language.

```text
"Where did I spend the most this month?"

"How can I reduce my food expenses?"

"Add ₹250 for groceries."

"Suggest a better budget based on my spending habits."
```

The assistant provides contextual responses based on available financial information.

#### Capabilities

- Conversational expense logging
- Contextual financial questions
- Spending pattern analysis
- Personalized spending summaries
- Financial recommendations
- Budget-related insights
- Text and voice interactions

---

### 04 — Behavioral & Regret Intelligence

**Understand the value of your purchases, not just their cost.**

Glass Ledger introduces behavioral analytics that help users identify emotional and impulsive spending patterns.

After three days, users can revisit purchases and reflect on whether they were worthwhile.

Purchases can be classified as:

- Worth it
- Neutral
- Regretted

These reflections are transformed into meaningful behavioral insights.

| Insight | Description |
| :--- | :--- |
| Regret Spending | Total amount spent on regretted purchases |
| Regret Rate | Proportion of rated purchases that were regretted |
| Category Analysis | Categories associated with regretted spending |
| Vendor Analysis | Frequently regretted or worthwhile purchases by vendor |
| Time-Based Patterns | Spending behavior at different times of day |
| Spending Trends | Changes in regretted spending over time |
| Worth-It Analysis | Purchases that delivered perceived value |

The objective is not simply to reduce spending, but to encourage more intentional financial decisions.

---

### 05 — Financial What-If Simulator

Explore how changing everyday spending habits could impact future finances.

Ask questions such as:

```text
"What if I reduced my food expenses by 20%?"

"What if I stopped ordering coffee every day?"

"What if I reduced my entertainment expenses?"
```

The AI analyzes available spending information and estimates:

- Potential monthly savings
- Potential annual savings
- Financial impact of lifestyle changes
- Personalized observations and recommendations

A safe environment to explore financial decisions before making them.

---

### 06 — Interactive Financial Analytics

Transform raw transactions into intuitive visual intelligence.

- Category-wise spending breakdowns
- Daily expenditure charts
- Month-over-month category comparisons
- Top spending categories
- Transaction history
- Daily spending averages
- AI-generated spending summaries
- Interactive Sankey cashflow visualization

#### Cashflow Visualization

Follow the movement of your money from total expenditure to individual spending categories and transactions.

```mermaid
flowchart LR
    A[Total Spending] --> B[Food]
    A --> C[Transport]
    A --> D[Shopping]
    A --> E[Entertainment]

    B --> F[Groceries]
    B --> G[Restaurants]
    C --> H[Fuel]
    C --> I[Cab Rides]
    D --> J[Clothing]
    D --> K[Electronics]
    E --> L[Movies]
    E --> M[Subscriptions]
```

The interactive cashflow experience makes complex financial information easier to understand.

---

### 07 — Intelligent Bill Splitting

Simplify shared expenses using AI-assisted bill allocation.

- Split bills through text, voice, or receipt images.
- Calculate individual payment amounts.
- Allocate specific items to participants.
- Generate detailed payment breakdowns.
- Save frequently used participant groups.
- Review each person's share.

Example:

```text
"Split a ₹2,400 dinner between four friends.
Alex ordered food worth ₹800.
Sam ordered food worth ₹600.
Divide the remaining amount equally between the other two."
```

Designed for shared meals, roommates, group trips, and social activities.

---

### 08 — Financial Spaces

Organize different areas of your financial life without mixing expenses.

| Space | Purpose |
| :--- | :--- |
| College | Campus expenses, food, transportation and books |
| Home | Groceries, utilities and household expenses |
| Personal | Shopping, subscriptions and leisure |
| Custom Spaces | Travel, projects, events and personalized spending |
| All Spaces | A consolidated view of financial activity |

#### Space Management

- Create unlimited custom spaces.
- Personalize space names, icons and colors.
- Switch between spending environments.
- Maintain separate transaction histories.
- Configure independent adaptive daily budgets.
- Migrate expenses between spaces when removing a space.
- View combined spending across all spaces.

---

### 09 — Smart Category Budget Management

Maintain control over monthly expenditure with category-specific budgets.

- Configurable monthly spending limits
- Customizable expense categories
- Visual budget progress indicators
- Remaining budget calculations
- Approaching-limit warnings
- Overspending alerts
- AI-generated budget suggestions

Category budgets complement adaptive daily budgeting, providing both long-term spending boundaries and day-to-day financial guidance.

---

### 10 — Multi-Currency & Travel Mode

Designed for spending across different currencies.

- Configurable base currency
- Automatically refreshed exchange rates
- Foreign currency detection
- AI-assisted currency interpretation
- Currency conversion
- Original transaction currency preservation
- Manual exchange rate configuration
- Multiple exchange rate API fallbacks

Manage international expenses without losing sight of their value in your preferred currency.

---

### 11 — Subscription Intelligence

Identify recurring expenses and manage financial commitments.

- Recurring expense detection
- Manual subscription management
- Monthly and yearly billing cycles
- Upcoming renewal information
- Subscription renewal alerts

Designed to help users become more aware of recurring spending.

---

### 12 — Environmental Awareness

Explore the potential environmental impact of everyday purchases.

Glass Ledger uses generative AI to estimate the carbon footprint associated with individual expenses.

These estimates encourage greater awareness of the relationship between spending decisions and environmental impact.

Carbon footprint values are AI-generated estimates rather than independently verified emissions measurements.

---

### 13 — Data Export & Reporting

Maintain control over your financial records with multiple export formats.

| Format | Purpose |
| :--- | :--- |
| PDF | Readable financial reports |
| CSV | Spreadsheet analysis and external financial tools |
| JSON | Structured data export and backups |

![PDF](https://img.shields.io/badge/PDF-Export-222222?style=for-the-badge&logo=adobeacrobatreader)
![CSV](https://img.shields.io/badge/CSV-Export-222222?style=for-the-badge)
![JSON](https://img.shields.io/badge/JSON-Export-222222?style=for-the-badge&logo=json)

---

## Technology Stack

<div align="center">

<img src="https://skillicons.dev/icons?i=react,ts,tailwind,vite,nodejs,npm,html,css&theme=dark" />

</div>

<br>

| Technology | Purpose |
| :--- | :--- |
| React 19 | Component-based frontend architecture |
| TypeScript | Type-safe application development |
| Google Gemini | Multimodal AI and financial intelligence |
| Google Gen AI SDK | AI model integration |
| Tailwind CSS 4 | Responsive interface styling |
| Motion | Animations and fluid interface transitions |
| Recharts | Interactive financial visualizations |
| Lucide React | Interface iconography |
| date-fns | Date calculations and budget period management |
| Vite | Development environment and production builds |
| Browser LocalStorage | Local financial data persistence |
| jsPDF | PDF report generation |
| jsPDF AutoTable | Structured financial report tables |
| Exchange Rate APIs | Currency conversion |

---

## Architecture

Glass Ledger follows a modular, component-driven frontend architecture that separates presentation, financial calculations, application state, and AI integration.

```mermaid
flowchart TD
    A[User Interface] --> B[React and TypeScript]

    B --> C[Expense Capture]
    B --> D[Financial Management]
    B --> E[Financial Analytics]

    C --> F[Text / Voice / Receipt / SMS]
    F --> G[Gemini AI Service]
    G --> H[Structured Expense Data]

    C --> H
    H --> I[LocalStorage]
    D --> I

    D --> J[Adaptive Budget Engine]
    I --> J
    J --> K[Daily Allowance]
    J --> L[Dynamic Recalculation]
    J --> M[Overspending Alerts]

    I --> E
    E --> N[Charts and Cashflow]
    E --> O[Behavioral Intelligence]
    E --> P[Category Insights]

    G --> Q[AI Financial Assistant]
    G --> R[What-If Simulation]
    G --> S[Intelligent Bill Splitting]
```

### Adaptive Budget Engine

The daily budgeting engine operates independently of generative AI, using deterministic financial calculations.

```mermaid
flowchart TD
    A[Create Budget Plan] --> B[Set Amount and Duration]
    B --> C[Calculate Baseline Daily Allowance]
    C --> D[Record Expense]
    D --> E[Calculate Remaining Funds]
    E --> F{Daily Limit Exceeded?}

    F -->|Yes| G[Display Overspending Alert]
    F -->|No| H[Update Available Balance]

    G --> I[Recalculate Future Allowance]
    H --> I

    I --> J[Update Budget Dashboard]
    J --> K{Budget Period Ended?}

    K -->|No| D
    K -->|Yes| L[Display Budget Completion Summary]
```

This approach provides predictable budgeting calculations without relying on AI-generated numerical estimates.

---

## Design Philosophy

Glass Ledger brings a product-first approach to personal finance.

### Minimalism

Financial information presented with clarity and without unnecessary visual clutter.

### Glassmorphism

Translucent surfaces, layered visual depth, and carefully balanced interface elements.

### Fluid Motion

Purposeful animations, smooth transitions, and responsive interactions.

### Adaptive Appearance

Light and dark themes designed around user preferences.

### Intelligent Interaction

Natural language and multimodal AI reduce the effort required to manage everyday finances.

### Financial Awareness

Every feature is designed to help users understand, reflect on, and improve their financial behavior.

---

## Project Structure

```text
Expence-Tracker/
│
├── src/
│   ├── components/
│   │   ├── AIAssistant.tsx
│   │   ├── AISpendingSummary.tsx
│   │   ├── DailyBudgetCard.tsx
│   │   ├── BudgetManager.tsx
│   │   ├── BudgetProgress.tsx
│   │   ├── CashflowSankey.tsx
│   │   ├── Charts.tsx
│   │   ├── EditExpenseModal.tsx
│   │   ├── ExpenseForm.tsx
│   │   ├── ExpenseList.tsx
│   │   ├── GlassCard.tsx
│   │   ├── RegretInsights.tsx
│   │   ├── RegretNudge.tsx
│   │   ├── SessionBar.tsx
│   │   ├── SessionManagerModal.tsx
│   │   ├── SplashScreen.tsx
│   │   ├── SplitBillModal.tsx
│   │   ├── SubscriptionAlerts.tsx
│   │   ├── SubscriptionManager.tsx
│   │   ├── TopCategoriesSummary.tsx
│   │   ├── Waves.tsx
│   │   └── WhatIfSimulator.tsx
│   │
│   ├── contexts/
│   │   ├── CurrencyContext.tsx
│   │   └── ThemeContext.tsx
│   │
│   ├── services/
│   │   └── geminiService.ts
│   │
│   ├── utils/
│   │   ├── categoryIcons.tsx
│   │   ├── dailyBudgetUtils.ts
│   │   ├── sessionIcons.tsx
│   │   └── spendingUtils.ts
│   │
│   ├── App.tsx
│   ├── main.tsx
│   ├── constants.ts
│   ├── types.ts
│   ├── utils.ts
│   └── index.css
│
├── .env.example
├── .gitignore
├── index.html
├── metadata.json
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 22.12+ or a compatible newer LTS release
- npm
- Google Gemini API key

Obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

### 1. Clone the Repository

```bash
git clone https://github.com/juug24btech22417-del/Expence-Tracker.git

cd Expence-Tracker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory using `.env.example` as a reference.

```env
GEMINI_API_KEY=your_gemini_api_key
```

Never commit actual API credentials to GitHub.

### 4. Start the Development Server

```bash
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

Allow microphone access when using voice-powered features.

### Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

### Type Checking

```bash
npm run lint
```

---

## AI Integration

Glass Ledger integrates Google Gemini through the official Google Gen AI SDK.

The current implementation uses:

```text
gemini-3-flash-preview
```

### AI-Powered Capabilities

| Intelligence | Application |
| :--- | :--- |
| Natural Language Understanding | Conversational expense recording |
| Audio Interpretation | Voice-based expense capture |
| Image Understanding | Receipt scanning and extraction |
| Financial Analysis | Personalized spending insights |
| Budget Intelligence | AI-generated category budget recommendations |
| Scenario Analysis | What-if financial simulations |
| Transaction Parsing | SMS-based expense extraction |
| Intelligent Allocation | Group bill splitting |
| Currency Interpretation | Foreign currency expense processing |
| Environmental Estimation | Purchase-related carbon footprint estimates |

Core budget calculations and financial aggregations are handled by deterministic application logic, while Gemini provides multimodal understanding and contextual intelligence.

AI-generated recommendations and financial estimates should be reviewed before use.

Model availability, API quotas, and usage limitations depend on Google's Gemini service.

---

## Data & Privacy

Glass Ledger uses a browser-based persistence approach for its core financial data.

Locally stored information includes:

- Expense history
- Financial spaces
- Expense categories
- Monthly category budgets
- Adaptive daily budget plans
- Currency preferences
- Theme preferences
- Saved bill-splitting groups

Financial information remains in the browser unless required by an AI-powered feature.

AI-enabled functionality sends relevant inputs and financial context to the Google Gemini API for processing.

### Security Considerations

The current implementation is intended for local development and demonstration.

Before public production deployment, Gemini API requests should be moved to a secure server-side endpoint to prevent client-side API key exposure.

Browser LocalStorage is not an encrypted financial vault. Sensitive financial information should be handled accordingly.

---

## Roadmap

### Financial Intelligence

- [ ] Predictive spending analytics
- [ ] AI-generated monthly financial reports
- [ ] Financial health scoring
- [ ] Personalized savings goals
- [ ] Automated budget optimization
- [ ] Recurring adaptive budget cycles

### Platform & Infrastructure

- [ ] Secure server-side AI integration
- [ ] User authentication
- [ ] Cloud database synchronization
- [ ] Persistent subscription management
- [ ] Progressive Web App support
- [ ] Offline-first expense recording
- [ ] Native mobile application

### Financial Connectivity

- [ ] Automated bank statement imports
- [ ] Shared financial spaces
- [ ] Collaborative expense management
- [ ] Investment portfolio tracking
- [ ] Advanced financial report customization

---

## Contributing

Feedback, feature suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement your changes.
4. Commit your changes.
5. Submit a pull request.

```bash
git checkout -b feature/your-feature

git commit -m "Add your feature"

git push origin feature/your-feature
```

For bugs or feature requests, visit the [Issues](https://github.com/juug24btech22417-del/Expence-Tracker/issues) section.

---

## Author

<div align="center">

### Dhruv Bijapur

Building intelligent, design-driven digital experiences at the intersection of artificial intelligence, software engineering, and human-centered design.

<br>

[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/juug24btech22417-del)
[![Portfolio](https://img.shields.io/badge/Portfolio-181717?style=for-the-badge&logo=vercel&logoColor=white)](https://portfolio-3d-ten-puce.vercel.app)

</div>

---

<div align="center">

# G L A S S &nbsp; L E D G E R

**More than an expense tracker. A smarter relationship with money.**

*Know your spending. Understand your habits. Own your finances.*

<br>

If you find this project interesting, consider giving it a star.

![Stars](https://img.shields.io/github/stars/juug24btech22417-del/Expence-Tracker?style=social)

<br>

**Designed with intention. Engineered for intelligence.**

</div>

