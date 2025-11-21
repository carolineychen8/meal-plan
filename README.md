# Meal Planner Web App

A full-stack meal planning application built with Next.js, Prisma, SQLite, and Tailwind CSS.

## Features

- **Weekly View**: 7-day calendar grid with 3 meals per day (breakfast, lunch, dinner)
- **Daily View**: Focused view of meals for a single day
- **Meal Editor**: Modal form to add/edit meal names and ingredients
- **Grocery List**: Auto-generated shopping list from weekly meal ingredients
- **SQLite Database**: Local database for meal storage

## Tech Stack

- **Frontend**: Next.js 14 + React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite via Prisma ORM
- **Date Handling**: date-fns

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

Generate Prisma client and create the database:

```bash
npm run prisma:generate
npm run prisma:push
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
meal-plan/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── dev.db                 # SQLite database (created after setup)
├── src/
│   ├── app/
│   │   ├── page.tsx           # Weekly view (home page)
│   │   ├── daily/
│   │   │   └── page.tsx       # Daily view
│   │   ├── grocery/
│   │   │   └── page.tsx       # Grocery list page
│   │   ├── layout.tsx         # Root layout with navigation
│   │   ├── globals.css        # Global styles
│   │   └── api/
│   │       ├── meals/
│   │       │   ├── route.ts   # GET/POST meals
│   │       │   └── [id]/
│   │       │       └── route.ts  # DELETE meal
│   │       └── grocery/
│   │           └── route.ts   # GET grocery list
│   ├── components/
│   │   └── MealEditor.tsx     # Meal editor modal
│   └── lib/
│       └── prisma.ts          # Prisma client singleton
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## API Endpoints

### Meals

- `GET /api/meals?week=YYYY-MM-DD` - Get all meals for a week
- `GET /api/meals?date=YYYY-MM-DD` - Get meals for a specific day
- `POST /api/meals` - Create or update a meal
- `DELETE /api/meals/[id]` - Delete a meal

### Grocery List

- `GET /api/grocery?week=YYYY-MM-DD` - Get aggregated ingredient list for a week

## Usage

### Adding a Meal

1. Click on any meal slot in the weekly or daily view
2. Enter the meal name and ingredients (comma-separated)
3. Click "Save"

### Generating a Grocery List

1. Navigate to the weekly view
2. Click "Generate Grocery List for This Week"
3. View the aggregated list of ingredients
4. Check off items as you shop
5. Print the list if needed

### Navigation

- **Weekly View**: See all meals for the week in a grid layout
- **Daily View**: Focus on a single day's meals
- Use Previous/Next/Today buttons to navigate between weeks or days

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:push` - Push schema changes to database
- `npm run prisma:studio` - Open Prisma Studio (database GUI)

## Database Schema

```prisma
model Meal {
  id          Int      @id @default(autoincrement())
  date        String   # Format: YYYY-MM-DD
  mealType    String   # "breakfast", "lunch", or "dinner"
  name        String   # Meal name
  ingredients String   # Comma-separated list
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

## Notes

- The app uses a local SQLite database stored at `prisma/dev.db`
- Week starts on Monday
- Ingredients are normalized to lowercase and deduplicated in the grocery list
- The grocery list shows how many times each ingredient appears across meals
