# AI prompts used in this project

I used AI coding tools while building this project. This file is an honest record of that.

## What AI was used for

The assignment allows AI help for authentication, user management, roles and RBAC.
I also used AI help outside those areas. AI-assisted work in this repo includes:

- the task API (create, update, assign, status changes, delete)
- task ordering and the move/reorder endpoint
- Socket.IO real-time events
- the task UI (board, list, forms, dashboard)
- drag-and-drop on the Kanban board
- deployment to Railway
- refactors and code clean-up across the frontend and backend
- toasts, demo data and the mobile login screen

So the task, ordering, socket and drag-and-drop parts were not written fully by hand.

## Where these prompts come from

The prompts below are copied word for word from my chat with the Hark assistant on 5 Dec 2026
(spelling and voice-typing mistakes kept as they were). Messages that were not about the code,
and anything with login details, are left out.

Coding chats from before 5 Dec 2026, including the original auth, users, roles and RBAC work,
are not in this record, so those prompts are not listed here. I have not rewritten or guessed them.

## Deployment

<details>
<summary>Deploy the app to Railway with Supabase (full prompt)</summary>

````text
I want you to deploy my existing full-stack project from GitHub to Railway.

Your task is to handle the complete deployment process with minimal manual work from my side.

1. Analyze the Project

* Inspect the complete repository structure.
* Identify the frontend framework, backend framework, database, and all dependencies.
* Understand how the frontend communicates with the backend.
* Check existing environment variables and configuration files.
* Identify any deployment-related issues.

2. Railway Deployment

Deploy the application to Railway using my existing GitHub repository.

My preferred architecture:

* Frontend and backend hosted together in one Railway service, if supported by the existing architecture.
* Supabase PostgreSQL remains the database.
* Express handles API requests and Socket.IO if applicable.
* One public Railway domain for the entire application.

3. Configure Production

* Configure the correct build and start commands.
* Configure production environment variables.
* Configure frontend production API URLs.
* Configure CORS and Socket.IO.
* Ensure Express serves the production frontend build if using a single service.
* Configure SPA fallback routing.
* Ensure the application listens on Railway’s PORT environment variable.
* Configure database connections correctly.

4. Supabase Integration

* Preserve my existing Supabase project and database.
* Do not create a new database.
* Do not delete, reset, or overwrite existing data.
* Verify the production database connection.
* Apply migrations only when necessary and safe.

5. Security

* Never commit .env files or secrets to GitHub.
* Never expose Supabase service role keys to the frontend.
* Configure secrets through Railway environment variables.
* Verify authentication and authorization in production.

6. Testing

After deployment, verify:

* Frontend loads correctly.
* Backend API works.
* Database connectivity works.
* Authentication works.
* CRUD operations work.
* Socket.IO works, if implemented.
* Page refresh and nested routes work.
* No critical errors appear in Railway logs.

7. Important Rules

* Do not unnecessarily rewrite existing code.
* Do not change the UI or existing application functionality.
* Do not replace Supabase with another database.
* Do not create duplicate Railway services unnecessarily.
* Do not assume deployment succeeded without verification.
* If configuration changes are required, explain them and implement them safely.
* If you need access credentials or approval, ask me instead of guessing.
* Do not expose any secrets in terminal output or reports.

8. Final Deliverables

Once deployment is complete, provide:

1. Live website URL.
2. Railway deployment URL.
3. Backend API URL.
4. Deployment architecture.
5. Environment variables configured.
6. Build and deployment status.
7. Testing results.
8. Any remaining issues.

Primary objective: Get my existing GitHub project running successfully on Railway with Supabase as its database, preferably using a single Railway service for both frontend and backend.

Start by inspecting the repository. Then proceed step by step until deployment is verified.
````

</details>

> Why I can not sigin to dashboard? All the env and the backend is fine right?

> Make it like when I push any changes , auto manly it should host

## Authentication (login screen)

> In mobile, I already fixed the sign-in pop-up. Earlier in local, it was in the center. Now it is going to the top left side. Can you fix it and push it, make it live?

> So when I-- first of all, uh, I can't see the, that top image fully, so make it redesigned. I want to see the image fully and the above content. Second, if I click the admin below this, the username is coming, the password is not coming. So fix the code. Like if I plus the password also Should come. Fix it, I'd say

> What did you mean ? Btw this is a demo website so clients don’t wanna add the type all time , so do that pls

> Can you redesign the login page in the mobile like this, like this? And yeah, do not keep the existing view image only. Don't touch the image. Keep it. It's fine if it is cropping. It is fine. Keep it like this

> In bottom, there is some free space, so can you shift some content to, uh, bottom and show the monkey little more? Like, make it aligned and make it perfect

## Demo data

> So in the dashboard there is no data, so can you add some dummy data? So the dummy data should be simple. It shouldn't look like AI-generated datas. So give some dummy data to the dashboard and make it live

## Notifications (task, project, member, user and auth actions)

> So in the dashboard, there is no notification if I do something. So can you enable notification? There is a famous package. I don't remember the f- package and, uh, yeah, make it. Then can you enable the notification thing?

## Code simplification and refactors

Read-only audit of the whole project (frontend and backend):

<details>
<summary>Code simplification audit (full prompt)</summary>

````text
COMPLETE CODE SIMPLIFICATION AUDIT — READ ONLY

Act as a senior developer reviewing my entire project with the goal of making the code simple enough for a fresher or junior developer to understand and write.

Main objective

My application is already working correctly. The UI, APIs and functionality are already implemented.

I do NOT want bug fixing, redesigning or new features.

I want to identify code that is unnecessarily complicated, lengthy, repetitive or over-engineered and could be rewritten in a simpler way.

For example:

* A 100-line component that could be written in 50 clear lines.
* A complicated function that could use simple conditions.
* Multiple unnecessary helper functions doing a simple task.
* Excessive React hooks.
* Complicated state management for simple functionality.
* Unnecessary TypeScript types and generics.
* Multiple layers of API functions.
* Backend services with unnecessary abstractions.
* Repeated code that could be written more directly.
* Unnecessary comments and code that makes the project harder to understand.

The goal is simple, readable, fresher-level code without changing application behaviour.

1. Inspect Every File

Scan the complete project.

Inspect every relevant file in:

Frontend

* Pages
* Components
* Hooks
* Context
* API functions
* Utilities
* Types
* Forms
* State management
* CSS and styling-related code

Backend

* Routes
* Controllers
* Services
* Middleware
* Authentication
* Validation
* Database queries
* Prisma operations
* Socket.IO
* Utilities
* Types

Also inspect configuration files and dependencies where relevant.

Do not skip files because they look small or unimportant.

2. Identify Complicated Code

Review every function and component.

Look for:

* Unnecessarily long functions
* Unnecessarily long components
* Complicated conditional logic
* Nested ternary operators
* Too many nested conditions
* Unnecessary useMemo and useCallback
* Unnecessary useEffect
* Unnecessary custom hooks
* Excessive useState variables
* Complex array and object operations
* Unnecessary callbacks
* Advanced TypeScript patterns without a real need
* Excessive interfaces and generics
* Unnecessary helper functions
* Duplicate logic
* Unnecessary abstractions
* Over-engineered API handling
* Over-engineered backend architecture
* Repeated code
* Unnecessary comments

Do not assume that fewer lines always mean better code. Identify opportunities where the code can become both shorter and easier to understand.

3. Check Whether Entire Files Can Be Removed

Identify files that are genuinely unnecessary.

Examples:

* Completely unused components
* Unused utility files
* Duplicate implementations
* Old versions of components
* Unused hooks
* Unused services
* Dead code files
* Unused assets

Do not recommend deleting an entire file just because one function inside it is unused.

Verify imports, dynamic usage, routes, framework conventions and indirect references before classifying a file as removable.

4. Classify Every File

Give every inspected file one of these statuses:

* NEEDS SIMPLIFICATION — Code is more complicated or lengthy than necessary.
* MINOR SIMPLIFICATION — Only a few functions or sections need simplification.
* ALREADY SIMPLE — Code is already clear and understandable.
* POSSIBLY UNUSED — Potentially unused, but requires further verification.
* SAFE TO REMOVE — Confirmed completely unnecessary.
* KEEP AS IT IS — Complexity is justified by security, functionality or technical requirements.

Do not classify every file as needing changes.

5. Provide Exact Simplification Opportunities

For every file marked as needing simplification, provide:

1. Exact file path.
2. Component or function name.
3. Current approximate line count, if available.
4. What makes the implementation complicated.
5. Which React, JavaScript or TypeScript concepts make it unnecessarily complex.
6. How it could be rewritten using basic concepts.
7. Whether functionality can remain exactly the same.
8. Estimated line-count reduction, clearly marked as an estimate.

Give concrete examples of the unnecessary complexity. Do not provide vague statements such as “this file needs cleanup.”

6. Fresher-Level Coding Standard

Use this standard when evaluating the code:

Prefer:

* Simple functions
* Basic JavaScript
* Basic TypeScript
* useState when appropriate
* useEffect only when necessary
* Simple if/else
* map, filter and find
* Normal async/await
* Clear variable names
* Straightforward React components
* Simple Express routes and controllers
* Understandable Prisma queries

Avoid unnecessary:

* Advanced abstractions
* Complex generics
* Unnecessary custom hooks
* Excessive helper functions
* Unnecessary architecture layers
* Over-engineered state management
* Complicated patterns for simple operations

Do not recommend removing necessary security or data-integrity logic.

7. Preserve Existing Behaviour

The following must remain unchanged during the eventual refactoring:

* UI design
* Layout and styling
* All existing pages
* API endpoints and contracts
* Authentication
* Authorization
* Admin and User permissions
* Database behaviour
* Socket.IO functionality
* Existing application features

This is a code-readability exercise, not a redesign.

8. Do Not Modify Anything Yet

IMPORTANT:

This is the first phase only.

* Do not edit source files.
* Do not delete files.
* Do not remove dependencies.
* Do not rewrite functions.
* Do not change API logic.
* Do not modify the database.
* Do not create unnecessary files.

Only inspect and analyse.

9. Final Report

Create a detailed report named CODE_SIMPLIFICATION_AUDIT.md.

Include:

A. Project overview

Total relevant files discovered and inspected.

B. Files needing major simplification

List exact file paths, functions and reasons.

C. Files needing minor simplification

List exact file paths and sections.

D. Files already simple

List files that should not be changed.

E. Potentially removable files

List files that appear unused and the evidence supporting that conclusion.

F. Estimated simplification opportunities

Show current and estimated future line counts where measurable.

G. Recommended execution order

Group the files into manageable batches, starting with the most unnecessarily complicated files.

H. Security-sensitive code

Identify code that must remain functionally unchanged even if it looks complicated.

I. Final checklist

Include every inspected file and its classification.

Final instruction

I do not want you to simplify anything in this phase.

I want a complete and accurate map of my project showing exactly:

* Which files are unnecessarily complicated.
* Which functions need rewriting.
* Which components can be shorter.
* Which files are already simple.
* Which files are genuinely unused and removable.

This report will be used to prepare a separate second prompt that will perform the actual code simplification.

Do not modify my application during this audit.
````

</details>

Landing page refactor:

<details>
<summary>Landing page component reuse (full prompt)</summary>

````text
LANDING PAGE — COMPONENT REUSE & CSS SIMPLIFICATION

Act as a senior React developer. Refactor my existing LandingPage.tsx to make the implementation shorter, cleaner and easier for a junior developer with around 2 years of experience to understand.

1. Main objective

My landing page is already working correctly.

I do not want a redesign or new functionality.

I want to reduce:

* Repeated JSX.
* Repeated Tailwind CSS classes.
* Duplicate button implementations.
* Repeated navigation links.
* Unnecessary wrapper elements.
* Long className strings.
* Unnecessary component logic.
* Over-engineered styling.
* Unnecessary helper functions.

The main goal is to reuse components and styles instead of writing the same code repeatedly.

2. Create reusable components

Inspect the entire LandingPage and identify repeated UI elements.

A. Reusable Button Component

I have several buttons using similar styling.

For example:

<button
  type="button"
  onClick={openLogin}
  className="inline-flex items-center gap-2 bg-still-cream px-3 py-2.5 text-sm font-medium text-still-ink transition-colors hover:bg-still-sand sm:px-4"
>
  Sign in <ArrowUpRight size={16} />
</button>

Instead of repeating this implementation, create a reusable button component.

Example usage:

<LandingButton onClick={openLogin} variant="cream">
  Sign in
</LandingButton>

Support only the styling variants that are actually needed in the landing page.

Possible variants:

* cream
* dark
* outline
* text

Do not create unnecessary variants.

The component must preserve:

* Existing Tailwind styling.
* Hover effects.
* Responsive styling.
* Button sizes.
* Icons.
* Click behaviour.

Do not force visually different buttons to share the same appearance.

B. Navigation Component

Reuse navigation links instead of writing the same links separately for desktop and mobile.

Keep the existing mobile menu functionality.

C. Repeated UI Elements

Inspect for other genuinely repeated elements, such as:

* CTA buttons.
* Feature cards.
* Footer navigation links.
* Repeated icon and text combinations.

Create reusable components only when they provide a real benefit.

Do not create a separate component for every small JSX element.

3. Reduce repeated Tailwind CSS

This is one of the most important requirements.

Example of unnecessary repetition:

<button className="inline-flex items-center gap-2 bg-still-cream px-3 py-2.5 text-sm font-medium text-still-ink transition-colors hover:bg-still-sand sm:px-4">

When the same styling appears in multiple places, reuse it.

Prefer:

1. Reusable components with simple variants.
2. Named CSS classes in the existing stylesheet when a long group of styles is genuinely shared.
3. Existing Tailwind utilities for styles that are unique to one element.

Do not move every Tailwind class into CSS.

Do not create a complicated styling system.

Keep the existing project styling conventions.

4. Simplify LandingPage.tsx

Review the complete file and reduce unnecessary code.

Look specifically for:

* Duplicate button JSX.
* Repeated navigation JSX.
* Repeated className strings.
* Unnecessary conditional class expressions.
* Repeated event handlers.
* Unnecessary state variables.
* Unnecessary React hooks.
* Unnecessary wrapper elements.
* Repeated feature-card styling.
* Long JSX sections that can use small reusable components.

Use simple React components, props, arrays, map and basic conditions.

5. Preserve the exact existing design

This requirement is mandatory.

Do not change:

* Layout.
* Colours.
* Typography.
* Font sizes.
* Spacing.
* Responsive breakpoints.
* Mobile appearance.
* Desktop appearance.
* Animations.
* Hover effects.
* Videos.
* Images.
* Navigation behaviour.
* Login dialog.
* Login functionality.
* Scroll animations.
* Feature card reveal animations.
* Footer animations.

The refactored output must look exactly like the current landing page.

6. Preserve existing functionality

Keep all existing behaviour, including:

* Mobile navigation.
* Sign-in URL handling.
* Login dialog opening and closing.
* Dashboard redirection.
* Responsive login layout.
* Scroll progress animation.
* IntersectionObserver card animation.
* Reduced-motion support.
* Section navigation.
* Video playback.
* All existing buttons and actions.

Do not remove any functionality to reduce code.

7. Coding style

Write code as a practical junior developer would.

Prefer:

* Simple React components.
* Basic TypeScript.
* Straightforward props.
* Normal functions.
* Simple arrays and map.
* Basic if/else conditions.
* Reusable components.
* Clear variable names.

Avoid:

* Unnecessary abstractions.
* Advanced TypeScript generics.
* Excessive hooks.
* Complicated component architecture.
* Complex styling utilities.
* Unnecessary helper components.
* Over-engineered variant systems.
* Extremely compressed JSX.

8. Maximum practical line reduction

Try to achieve the maximum reasonable reduction in the total code.

However:

* Readability is more important than squeezing everything into fewer lines.
* Reuse components instead of repeating markup.
* Reuse styling instead of copying long className strings.
* Do not create components that make the code harder to understand.

9. Execution instructions

Before editing:

1. Inspect the current LandingPage.tsx.
2. Inspect the existing stylesheet.
3. Check existing reusable components.
4. Check how the login and navigation functionality works.
5. Identify genuinely repeated JSX and CSS.

Then implement the actual changes.

Do not give me another audit instead of modifying the source code.

Update the existing files only where necessary. Do not create unnecessary files.

Do not modify unrelated pages or components.

10. Verification

After refactoring:

* Run TypeScript checks.
* Run ESLint.
* Run the frontend build.
* Check for missing props and imports.
* Verify mobile and desktop layouts.
* Verify every button action.
* Verify the login dialog.
* Verify all animations and navigation.

Compare the original and refactored UI.

11. Final report

Tell me:

1. Which reusable components were created.
2. Which repeated CSS classes were eliminated.
3. Which repeated JSX blocks were eliminated.
4. Which existing functions or hooks were simplified.
5. Original and final line counts.
6. Actual percentage of line reduction.
7. Build and TypeScript results.

FINAL REQUIREMENT:

I want a shorter and cleaner LandingPage that uses reusable components and avoids writing the same Tailwind CSS repeatedly.

Do not redesign anything.

Do not change any logic.

Do not sacrifice readability.

Make the code look natural, simple and maintainable, as if a developer with around 2 years of experience wrote it.




Read this
````

</details>

Backend simplification (routes, services, task ordering, sockets, Prisma):

> So right now I am doing the landing page. So can you work on the backend thing? So take all the backend and simplify the code. Like, don't write it like AI slope. Write it like only a human kid writing the code. So you do the backend, I will handle the front end. So Change all the code, backend, Prisma, everything until you're done. So I will handle the frontend part

> Push to testing branch

> So check the backend and check everything. Do not find the interviewer or any people that it is AI, so it should be so minimal. So check again and test everything and, uh, yeah, push it

Frontend simplification (landing page, all pages, task UI, drag-and-drop):

> So in the front end, go to landing page and that landing page is so messed up actually. For example, do one first thing, like there is a button component there. If there is no button component, create it from shadci and then install it, okay? I hope there is a button component. So call-- create a button component and call it in landing page and reuse it. Now what I'm doing is that I am creating a different, different button every pa-- every time. So lots of C-CSS and it is going, so it is not optimized. So in the landing page, can you do that? Test it with the button component first and tell me what all the things we can optimize, like- Span is there, so we can create a span or a component and reuse it. So do that and just tell me

> So in the landing page, what else we can just optimize?

> See, in landing page in 161 line, there is a another button. So fix all the button man, and there is a landing button, landing page button. And why we are using the CSS if we have already it in? So fix everything in the landing page and give me

> Can you do everything in landing page? Every screen can optimize please, like reuse it. Less number of CSS used component, so it is the better practice, right? Do not copy the, uh, button span, everything it-- we are just rewriting. So make it less and less logic. Make it-- do not look like AI-generated, less code, uh Please fix everything in the front end also and push it. Check every pages and check everywhere and push it. Find bugs, fix it. Please help me

## Review against the assignment

The first message below continues in Malayalam (left out). That part asks to check the code against the assignment
document, check where AI was allowed, and validate the README.

> So this is the role of the entire project. So act like a senior interview checker and find the code. So they said do not use AI in this project. So act like a AI checker and find any AI slope or in our website and confirm ...

> So in this project, what else is left? Like what is left actually in this?

> Okay. Yeah, do the one to four and please don't, uh, betray me. Okay? So yeah, make it and do fix all the what's left thing on the list you mentioned and fix to main, merge to main after the PR and/or testing.
