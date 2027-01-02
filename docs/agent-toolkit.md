# The AWS Agent Toolkit and its Amplify skill

Paid 2027 was built with Claude Code and the AWS Amplify skill, for the AWS Amplify Your Ideas competition.

## Installed on 28 December 2026, before the first line of code

```
$ aws agent-toolkit add-skill --skill-name aws-amplify --agent claude-code --no-sign-request
Installed aws-amplify (v3) to Claude Code — ~/.claude/skills

$ aws agent-toolkit list-installed-skills
{
    "skills": [
        {
            "agent": "Claude Code",
            "name": "aws-amplify",
            "path": "~/.claude/skills/aws-amplify/SKILL.md"
        }
    ]
}
```

AWS CLI 2.44.8.

## What the skill decided

| Question | What the skill said | Where it is in this repository |
|---|---|---|
| Which generation of Amplify | Gen 3 for a new app: one file, one command | `amplify.jsonc` |
| How to host Next.js | The adapter `@aws-amplifygen3/adapter-nextjs` as the build command | `amplify.jsonc` |
| Where the signing secret lives | `aws amplifygen3 var set APP_SECRET --secret`, read at run time, never in the code | `lib/guard.ts` |
| Preview or live | Every change went to the preview first. Live only after a person said yes | `README.md`, "Deploy" |
| How long a request may take | 60 seconds, then the platform cuts it off | `app/api/price/route.ts`: 45 seconds for the shop's page, so the visitor gets a sentence and not an error page |

## The order on that day

1. `aws amplifygen3 create --name paid2027`
2. `aws amplifygen3 var set APP_SECRET --secret`
3. `aws amplifygen3 deploy` after each round of changes: a preview at its own address, ready in about 20 seconds
4. `aws amplifygen3 deploy -e production`

The commits of 28 December 2026 in this repository show the same order.
