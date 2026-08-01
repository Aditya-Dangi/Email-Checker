---
name: word-learning-guide
description: "Generate complete Microsoft Word-ready software learning guides from beginner to strong intermediate. Use when user asks for structured training content with concepts, code examples, diagrams, interview Q&A, mini project, and cheat sheet."
argument-hint: "Topic name (for example: Angular, Spring Boot, Node.js, Docker)"
user-invocable: true
---

# Word Learning Guide Generator

Use this skill to create a complete, professional, Microsoft Word-ready learning guide for a user-provided software topic.

## When to Use

- User asks for full training notes, handbook, guide, or documentation for a technology topic.
- User wants beginner-to-intermediate progression with practical examples and interview preparation.
- User needs output that can be pasted directly into a Word document with clean heading hierarchy.

## Input

- Required: Topic name
- Optional: Preferred language or framework version

If topic is missing, ask the user for the topic before generating content.

## Audience and Goal

- Audience: Software engineer with approximately 1 year of professional experience
- Goal: Take learner from beginner level to strong intermediate level

## Output Rules (Mandatory)

1. Use proper heading hierarchy suitable for Word.
2. Use page-break style separators between major sections exactly as:

====================================================

3. Never skip fundamentals.
4. Never assume prior knowledge.
5. Keep progression logical and incremental.
6. Do not include advanced topics beyond intermediate level.
7. Do not use unexplained jargon.
8. Keep formatting professional, readable, and structured for direct Word export.

## Required Document Structure

1. `# Topic Name`
2. `## What You Will Learn` with a numbered roadmap
3. Progressive concept sections from basics to intermediate
4. `# Mini Project`
5. `# Cheat Sheet`

## Concept Section Template (Use for Every Concept)

For each concept, use this exact section flow:

### Concept Name

#### Definition
Explain in simple language.

#### Why It Exists
Explain the business problem it solves.

#### How It Works
Explain step-by-step.

#### Real World Example
Provide relatable examples.

#### Code Example
Provide production-quality code.

Explain every line of code.

#### Diagram
Generate a clear text-based diagram (flow or boxed style).

Explain the diagram.

#### Common Mistakes
List common beginner mistakes.

#### Interview Questions
Provide:
- Basic Question (+ detailed answer)
- Intermediate Question (+ detailed answer)
- Scenario-Based Question (+ detailed answer)

#### Summary
Give a concise recap of key learning points.

## Learning Flow Rules

1. Order topics progressively from beginner to intermediate.
2. Start with fundamentals before architecture and implementation details.
3. Cover practical usage before optimization and best practices.
4. Include real project examples as complexity increases.

## Special Requirements for Every Major Section

Each major section must include:
- Practical Example
- Real Project Use Case
- Diagram
- Code Example
- Interview Questions
- Summary

## Mini Project Section (Mandatory)

Include:

# Mini Project

Provide:
- Requirements
- Folder Structure
- Implementation Steps
- Code Examples
- Explanation

Keep the project realistic, achievable, and aligned with concepts introduced earlier.

## Cheat Sheet Section (Mandatory)

Include:
- Important Definitions
- Important Commands
- Important Syntax
- Frequently Asked Interview Topics

Use tables where useful for quick revision.

## Quality Checklist Before Finalizing

- Professional formatting
- Word-compatible heading structure
- Clear spacing and readability
- Tables used where useful
- Diagrams used where useful
- No skipped essential concepts
- No unexplained jargon
- Scope stays within beginner to strong intermediate

## Final Response Contract

Return a complete, polished document in one response, ready for direct export into Microsoft Word.
