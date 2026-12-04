# ChartWhisperer

**Technical Analysis · Trading Simulation · AI-Assisted Software Development**

## Project Overview

ChartWhisperer is an experimental trading research application designed to identify technical trading signals, visualize market behavior and evaluate trading strategies using historical market data.

The project represents my first extensive exploration of AI-assisted software engineering, combining financial domain research, software architecture and iterative development.

## Core Features

-   Historical intraday market data integration
-   Interactive financial charts
-   Technical indicators and candlestick pattern recognition
-   Rule-based trading signals
-   Historical trading simulation
-   Modular analysis and strategy components

## Technology Stack

| Technology      | Purpose                                           |
| --------------- | ------------------------------------------------- |
| React / Vite    | Frontend application                              |
| JavaScript      | Application and analysis logic                    |
| Chart.js        | Financial data visualization                      |
| Twelve Data API | Historical market data                            |
| ChatGPT         | Research, architecture and implementation support |
| Git / GitHub    | Version control                                   |

## System Architecture

```mermaid
flowchart TD
    A[Market Data API] --> B[Data Processing]
    B --> C[Technical Indicators]
    B --> D[Pattern Recognition]
    C --> E[Strategy Logic]
    D --> E
    E --> F[Signal Visualization]
    E --> G[Historical Trading Simulation]
```

## AI-Assisted Development

Initially, I combined traditional software development with AI-generated code. As the project progressed, I increasingly delegated implementation to AI while focusing on:

-   Domain research and requirements
-   Software architecture and modularization
-   Strategy definition
-   Functional testing and critical evaluation
-   Iterative problem-solving

The key lesson was that AI significantly accelerates implementation, but complex projects require clear priorities, defined milestones and structured product ownership.

These insights became the foundation for my subsequent Small-Cap Earnings Research project.

## Getting Started

```bash
npm install
```

Create a local `.env` file containing your own Twelve Data API key:

```env
VITE_TWELVE_API_KEY=your_api_key
```

```bash
npm run dev
```

## Project Status

|                  |                                                   |
| ---------------- | ------------------------------------------------- |
| Development      | 2025                                              |
| Estimated effort | 120–180 hours                                     |
| Type             | Independent research project                      |
| Status           | Experimental prototype – development discontinued |

This application is a research prototype, not a validated trading system.

---

_Beyond Coding. Building software in the age of artificial intelligence._
