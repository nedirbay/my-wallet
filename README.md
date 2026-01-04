# MyWallet

**MyWallet** is a comprehensive personal finance tracking application built with React Native and Expo. It helps you track your income and expenses, manage budgets, set saving goals, and visualize your financial health with intuitive analytics.

The application allows users to override defaults, categorize transactions, and provides intelligent features like "Rounding Up" to boost savings. Note: The application interface is primarily in Turkmen (Türkmençe).

## Features

- **Dashboard**: View daily budget allowance based on income and fixed expenses.
- **Transaction Tracking**:
  - Add Expenses and Incomes with categories.
  - Support for "Rounding Up" expenses (virtual savings).
  - Edit and Delete capability for all transactions.
- **Explore & Filters**:
  - View transaction history by Date (Day, Week, Month, Year).
  - Filter by Type (All, Expense, Income).
  - Visual breakdown of categories.
- **Analytics**:
  - Monthly reports including Total Income, Total Expenses, and Net Balance.
  - Category-wise spending breakdown with progress bars.
- **Goals**:
  - Create Savings Goals (e.g., "New Phone").
  - Add contributions to goals and track progress.
- **Smart Features**:
  - **Daily Budget**: Automatically calculates how much you can spend per day to last the month.
  - **Recurring Payments**: Track subscriptions and fixed bills.
- **Settings**:
  - Toggle Rounding Up and Notifications features.
  - Export data to CSV for external analysis.
- **Offline First**: All data is stored locally using SQLite.

## Tech Stack

- **Framework**: [Expo](https://expo.dev) (React Native)
- **Language**: TypeScript
- **Routing**: [Expo Router](https://docs.expo.dev/router/introduction)
- **Database**: [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- **Styling**: React Native StyleSheet with Theming support (Dark/Light mode).

## Getting Started

### Prerequisites

- Node.js (LTS version recommended)
- npm or yarn

### Installation

1.  Clone the repository:

    ```bash
    git clone https://github.com/yourusername/MyWallet.git
    cd MyWallet
    ```

2.  Install dependencies:

    ```bash
    npm install
    ```

3.  Start the application:

    ```bash
    npx expo start
    ```

4.  Run on your device:
    - Download the **Expo Go** app on iOS or Android.
    - Scan the QR code displayed in your terminal.

## Project Structure

- **app/**: Contains the main application screens and navigation structure (File-based routing).
  - **(tabs)**: Main tab navigation (Home, Explore, Analytics, Goals, Settings).
  - `add-expense.tsx`, `edit-transaction.tsx`, `add-goal.tsx`, etc.: Modal screens.
- **components/**: Reusable UI components (`ThemedText`, `ThemedView`, etc.).
- **constants/**: Theme colors and configuration.
- **hooks/**: Custom React hooks (`useExpenses`, `useBudget`, `useColorScheme`).
- **services/**: Core business logic and data access.
  - `database.ts`: SQLite database singleton wrapper.
  - `roundingUp.ts`: Logic for the rounding-up savings feature.
  - `exportData.ts`: CSV export functionality.
- **types/**: TypeScript interfaces and Enums.

## Key Features Guide

### 1. Rounding Up (Tegeleklemek)

When enabled, expenses like 12.40 TMT are "rounded up" to 13.00 TMT. The difference (0.60 TMT) is tracked as "Savings". This simulates the "spare change" saving method.

### 2. Daily Budget Calculation

The app calculates your **Remaining Budget** for the month (Income - Fixed Expenses - Spent). It then divides this by the **Remaining Days** in the month to show a "Safe to Spend" daily amount.

### 3. Goals

Set a target (e.g., 5000 TMT). You can manually "Add Contribution" to this goal. The progress bar visualizes how close you are to achieving it.

## License

This project is open source and available under the [MIT License](LICENSE).
