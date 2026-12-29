# Noēsis · Can a retry change your grade?

**Malak Alamir · Engineering notes on a team graduation project**

A student gets one of two questions right. They retry the missed question and answer it correctly. What should go in the database?

**The saved grade stays at 50%.** The student sees a separate 1/1 for practice. This distinction shaped the quiz API, the retry interface and the tests below.

[Study session data](study.json) · [Recalculate the results](check-study.cjs) · [Retrieval experiment](#when-the-tutor-loses-the-right-passage)

## What I worked on

I designed the first interface and visual identity, shared React development with teammates, took primary responsibility for the flashcard and quiz backends and contributed to the tutor. These notes cover the team architecture and the review changes in my portfolio edition. The new evaluation uses synthetic study records.

## Where the work happens

```mermaid
flowchart TD
    UI["React study interface"] --> API["Express API"]
    API --> Study["Card reviews and graded attempts"]
    Study --> DB[("SQLite")]
    API --> Jobs["Material ingestion job"]
    Jobs --> DB
    API --> Tutor["Tutor chat"]
    Tutor --> Retrieval["Retrieve lecture passages"]
    DB --> Retrieval
    Retrieval --> Model["Generate with configured provider"]
    Model --> Judge["Check support for the answer"]
    Judge --> Reply["Return an answer or explain the evidence gap"]
    UI --> Retry["Retry missed questions in browser memory"]
```

A file upload starts a job. The client polls for progress while the backend extracts text and divides it into passages. The study routes save user activity. The tutor uses those passages to build context for a question.

| Decision | Benefit | Cost |
| --- | --- | --- |
| Save a review event and return the next due date | The screen reflects the schedule that was actually saved | The UI needs a successful server response before confirming the next review |
| Keep practice in React state | Retrying cannot give a second grade or extra XP through this interface | Closing the page loses the current practice round |
| Keep a keyword fallback for retrieval | The app can still search a lecture without embeddings | Different wording can produce tied scores or no useful match |

## A quiz attempt under repeated requests

The test starts Express on a temporary local port and uses a fresh SQLite database. It seeds two questions, sends an answer twice with different choices and finishes twice. These are sequential requests. Concurrent writes need a separate test.

| Request | Observed result |
| --- | --- |
| Start an attempt | HTTP 200 and an attempt ID |
| Choose A for the stack question | Incorrect. C was pushed last |
| Resubmit C for that question | HTTP 409 · `answer_already_submitted` |
| Choose A for the queue question | Correct. A arrived first |
| Finish | 1/2, one missed question, 50% |
| Finish again | HTTP 409 · `attempt_already_finished` |
| Read the attempt directly from SQLite | 50% |

The API grades submitted answers. The test answers both questions. It does not establish a grading policy for skipped questions. The video separately shows the browser-only retry.

## Why the flashcard time changed

A fixed label beside **Good** can be misleading. The same rating on the same card produced two different intervals in this run.

| Rating | Repetitions after review | Next review |
| --- | ---: | ---: |
| Good | 1 | 1 day |
| Good | 2 | 3 days |
| Again | 0 | 1 hour |

The scheduler uses a simplified SM-2 rule. It computes the due timestamp before rounding the interval to three decimal places. One hour appears as 0.042 days in the record. The test checks that the timestamp returned by the API equals the timestamp in SQLite. The UI displays that timestamp in local time.

## Search results before and after the change

[Try the offline demo and inspect the search code](search/README.md). I changed the English tutor fallback to compare whole terms and weight rarer words. On 12 additional questions, the expected passage ranked first without a tie in nine cases, up from seven. The original experiment below is the baseline.

### When the tutor loses the right passage

I tested one question about each of six topics, then tried a second set with less direct wording. Both sets searched the same six passages. I disabled the embedding call for this experiment and excluded the shared course library to isolate the keyword fallback.

| Query set | Clear correct first result | Tied or zero top score | Clear wrong first result |
| --- | ---: | ---: | ---: |
| Direct wording | 6/6 | 0/6 | 0/6 |
| Paraphrased wording | 1/6 | 5/6 | 0/6 |

**Why ties matter.** “What could reverse my most recent edit?” returned the stack passage first. All six passages scored zero. Counting that as a success would reward the order of the rows in the database. The scoring script requires a positive score strictly above second place and the expected label.

The five unresolved cases include both ties and zero scores. This rule belongs to the evaluation. The application can still return passages in those cases. The app's grounding label also considers the maximum score and the number of passages, so a label alone cannot establish relevance.

These 12 hand-written questions are a diagnostic for one fallback. They do not measure generated answer quality, live model speed or student learning. A useful next experiment would compare keyword and embedding retrieval on unseen questions with independently labeled evidence.

### Recalculate the results

Save [study.json](study.json) and [check-study.cjs](check-study.cjs) in the same folder. With Node.js installed, run the following command. No packages or model keys are needed.

```sh
node check-study.cjs
```

The checker verifies the recorded review intervals, status codes and saved grade, then computes the table from all six candidate scores per question. It runs on recorded data. Generating new rankings requires the application backend.

## How a live tutor reply is built

1. The chat service checks access to the conversation and material. For a selected lecture it requests up to six passages and can add curated computer science material when the domain fits.
2. When vectors are available, retrieval uses cosine similarity with topic and heading adjustments. Missing embeddings or insufficient vector scores trigger keyword ranking. The tutor requests at most ten merged passages before removing duplicates.
3. The prompt combines question, history, retrieved passages and teaching context. Provider selection can use Groq or local Ollama. This is retrieval-augmented generation. It does not require training a new model.
4. The service checks the reply against the available evidence. A blocked reply gets a limited explanation and cannot create study items from the rejected output.

The chat route waits for the full response. For the original goal of a conversational tutor, I would measure time from send to visible reply, separate retrieval from generation, and review whether the explanation addresses the student's actual mistake. There is no live latency claim in this demo.

## Verification notes

The latest main test run passed **550 checks across 73 files** with Node.js 24.24.0. It used a local Chromium executable and a loopback-only workaround because the runner blocked network interface discovery. The separate legacy run passed 46 of 50 checks. The health, note and quiz checks failed when Ollama was unavailable, and their parent workflow also failed. The original session was repeated with identical results before the ranking change.

The tests cover application behavior. The generated tutor explanations still need a live model review.

[Back to the case study](../noesis.md)
