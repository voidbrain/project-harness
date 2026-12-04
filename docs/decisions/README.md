# Decisions

One page per decision that shapes the project: a choice between options someone could reasonably reopen (a format, a boundary, a dependency, a workflow). A record or step that depends on it links the page; the [architecture review](../agents/architecture-review.md) reads these pages before it proposes a change. Owner questions waiting for an answer are 🤔 in a record's Decisions cell; once answered, a decision that outlives the record gets a page here.

## Shape

Name the file after the subject (`docs/decisions/<subject>.md`), not a number. Each page has:

- **Context**: what forced the choice, with the record or step that raised it.
- **Decision**: what was chosen, by whom (the owner, or the agent within its rules), and the date.
- **Rejected options**: each alternative and why it lost, so a later review does not reopen it without new facts.
- **Supersedes**: the page or section this replaces, if any. A superseded page keeps its text and gains a dated line pointing to its successor; it is never rewritten as if it had always said the new thing.
- **Date**: when it was decided, and the date of each later amendment.

## Index

| Decision | Date | Status |
| --- | --- | --- |

List every page here: its link, its date, and Current, Amended or Superseded by a link.
