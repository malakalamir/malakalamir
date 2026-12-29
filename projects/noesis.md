# Noēsis · What happens after a wrong answer?

**Malak Alamir** · UI/UX design and full-stack development · Team graduation project

A student remembers that a stack is “last in, first out.” Then they push A, B and C onto a stack and pick **A** as the first item out. That gap between remembering a rule and applying it is where our study assistant gets interesting.

| [Product walkthrough · 1:08](noesis/demo.mp4) | [Team film · 2:09](noesis/film.mp4) |
| --- | --- |
| [![Quiz feedback in the Noēsis application](noesis/feedback.png)](noesis/demo.mp4) | [![A student surrounded by coursework in the team's animated film](noesis/film.jpg)](noesis/film.mp4) |
| Watch a student retry the one question they missed. | See the student experience our team imagined in Google Flow. |

I recorded the React interface running against our Express API and SQLite with sample study material. The walkthrough follows a flashcard, a two-question quiz and a retry. The tutor is shown separately below. The recording contains no live AI response.

[**Try the lecture search demo**](noesis/search/README.md) · [Inspect the source](noesis/search/lecture-search.cjs)

## My role

<img align="right" src="noesis/logo.png" width="112" alt="Noēsis glasses and eye logo">

**Design.** I chose the name Noēsis, designed the logo, wrote the slogan and created the first interface in Figma. I presented the design at our first project review and contributed to some of the early system diagrams.

**Development.** I worked with teammates across the React frontend. I was primarily responsible for the flashcard and quiz backends and contributed to parts of the AI tutor.

## Why the logo looks like glasses

I chose *noēsis*, a Greek word for the act of thinking or understanding, for the moment when an idea clicks. I drew the frames of a pair of glasses to represent knowledge. The eye gives the mark a focal point, and the astrological details bring in the night sky. I wanted the logo to suggest the feeling of finally seeing something clearly.

## From recall to a second attempt

### 1. Recall the rule

![A flashcard from the stacks and queues deck](noesis/flashcard.png)

The student tries to answer from memory, flips the card and rates their recall. **Again**, **Hard**, **Good** and **Easy** affect when the card comes back. Two students can both get the answer right and still need different amounts of practice.

### 2. Test the rule

![The quiz explains why C comes off the stack first](noesis/feedback.png)

Choosing **A** is a useful mistake. It would be correct for a queue. The quiz explains why **C** comes off the stack first and saves the missed question for review. The student answers the queue question correctly and finishes with 50%.

### 3. Retry the missed question

![A correct practice answer alongside the saved quiz result](noesis/retry.png)

I added a practice round that draws only from the questions the student missed. This time they choose **C**. The original score stays at 50%, and the separate practice result shows what they learned. Retries stay in the browser and award no extra XP.

### A follow-up for the tutor

![The tutor with the stacks and queues lecture selected](noesis/tutor.png)

> If I add A, B, C in order, why does a stack return C and a queue return A?

The student selects the lecture as the tutor’s source and asks in their own words. That keeps the example tied to the material they are studying.

## Inside the implementation

[**Explore the architecture and rerun the scoring checks**](noesis/engineering.md) · [Recorded API and retrieval results](noesis/study.json)

I tested what happens when a student submits a different answer twice. The API rejected the second choice and preserved the first grade. I also measured how well the keyword search handled questions phrased differently from the lecture.

Our React interface calls a Node.js and Express API. SQLite stores study activity. The tutor retrieves relevant passages from uploaded material to give the model context for a reply.

| Feature | Request | What the server does |
| --- | --- | --- |
| Flashcard review | Card ID and a recall rating from 1 to 4 | Reads the latest review, calculates the next due date and saves the new review in SQLite. |
| Quiz answer | Attempt ID, question ID and selected option | Checks the stored answer, rejects repeated submissions and returns an explanation. |
| Quiz review | Completed attempt ID | Calculates the percentage of submitted answers that were correct and retrieves the missed questions. |

### Following one quiz attempt

```mermaid
sequenceDiagram
    participant UI as React
    participant API as Express
    participant DB as SQLite
    UI->>API: Submit answer A
    API->>DB: Check attempt and stored answer
    DB-->>API: Correct option C
    API->>DB: Save incorrect response
    API-->>UI: Explain why C comes first
    UI->>API: Submit next answer A
    API->>DB: Check and save correct response
    API-->>UI: Confirm A
    UI->>API: Finish attempt
    API->>DB: Save score and load missed questions
    API-->>UI: 50% and the stack question
    UI->>UI: Retry C locally and keep the saved score
```

## Two questions we kept coming back to

**What would make this useful beyond a lecture summary?** The stack example became a good test for me. A summary gives the student the rule. A quiz reveals where they mix it up with another rule. Keeping missed questions available gives them a place to start the next study session.

**How quickly should the tutor respond?** We wanted a follow-up to feel like asking someone sitting beside you. The challenge was to get an explanation started while the question was still fresh. I would measure time to the first useful sentence alongside whether the answer explains the mistake and uses the right lecture.

---

[Back to my GitHub profile](https://github.com/malakalamir)
