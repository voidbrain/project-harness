Trouble: check:conventions counts the font-family line of an @font-face rule as a hand-built look, so a project cannot lower its count.
Who handles it: the agent of this pull request; when it does not move in a day, NERV takes over.
Cause: the check reads every declaration that gives a look and did not ask in which rule it stands; @font-face only names a font file.
Repair: font-family is let through in @font-face and nowhere else.
If it fails: after one failed try the owner is told.
Proof: by the agent of FPVBuddy, in the pull request that brings it 18.6.1: check:conventions counts 1 there and not 2, by 2027-01-02.
Looked for elsewhere: @font-face in the styles of the 8 projects with a list of hand-built parts; 1 has it counted, 7 have none counted.
Kept away by: the check test:tools in CI, with tools/test-hand-built-parts.mjs.
