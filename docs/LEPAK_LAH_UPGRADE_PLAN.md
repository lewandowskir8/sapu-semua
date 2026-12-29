# LEPAK LAH! — DEVELOPMENT MASTER PLAN

Continue developing Lepak Lah from GitHub repository `lewandowskir8/sapu-semua`.

Read AGENTS.md before doing anything. Refer to README.md, GAME_RULES.md and CHANGELOG.md where necessary.

## 1. Token-efficient development workflow

- Inspect only relevant files.
- Do not repeatedly scan the entire repository.
- Reuse existing functionality and shared components.
- Make targeted edits instead of rewriting entire files.
- Avoid unnecessary dependencies, research and lengthy explanations.
- Preserve existing game rules and functionality.
- Use separate feature branches for each phase.
- Run targeted tests and required regression tests.
- Fix critical gameplay bugs immediately.
- Defer noncritical grammar and cosmetic fixes until the polishing phase.
- Do not publish without my explicit approval.

I intend to complete major development using ChatGPT first. Once my usage limit is reached, I may use LM Studio for minor polishing tasks.

## 2. Persistent project documentation

Save this complete development plan, including the detailed requirements below, as:

`docs/LEPAK_LAH_UPGRADE_PLAN.md`

Create or update:

`docs/UPGRADE_PROGRESS.md`

The progress document must record:
- Completed and pending phases.
- Active feature branches.
- Modified files.
- Implementation decisions.
- Test results.
- Known bugs and limitations.
- Next recommended action.

Future ChatGPT sessions must be able to continue development using these documents without requiring the original conversation.

Keep documentation concise and update it after every completed phase.

# DEVELOPMENT PHASES

## Phase 1 — Four-letter multiplayer room codes

Standardise multiplayer room codes across all applicable Lepak Lah games.

Requirements:
- Exactly four uppercase letters from A–Z.
- No numbers or special characters.
- Accept lowercase input and automatically normalise it.
- Check for active room-code collisions and safely handle simultaneous room creation.
- Preserve existing invitation links and backward compatibility where necessary.
- Update room creation, joining, validation and displayed instructions.
- Reuse a shared room-code utility where practical.
- Preserve multiplayer connectivity and room isolation.
- Do not introduce unnecessary backend dependencies.

Test room creation, joining, duplicate codes, invalid input, invitation links and compatibility across affected games.

Branch: `feature/room-codes`

## Phase 2 — Unified multiplayer chat

Use Sapu Semua!'s existing chat system as the platform standard.

Integrate consistent chat into all applicable multiplayer games, including Tai Ti!, Betul Ke?, Harga Berapa? and Siapa Sus?

Requirements:
- Live room-specific messaging.
- Player names and selected avatars.
- Timestamps and unread message indicators.
- Expandable and collapsible chat.
- Quick reactions such as "Aiyo!", "GG weh", "Sabar lah" and "Nasib je tu".
- Basic spam prevention.
- Mobile keyboard compatibility.
- Prevent chat from obstructing gameplay or causing unwanted scrolling.
- Preserve existing chat functionality.
- Reuse shared components instead of duplicating code.

Test message synchronisation, reconnections and room isolation.

Branch: `feature/shared-chat`

## Phase 3 — Shared sound system

Audit Sapu Semua!'s existing audio implementation and create a consistent reusable sound system across Lepak Lah.

Include appropriate sounds for:
- Button interactions.
- Card selection and placement.
- Card shuffling and dealing.
- Passing.
- Turn notifications.
- Chat messages.
- Countdown warnings.
- Correct and incorrect answers.
- Winning and losing.

Use original or appropriately licensed lightweight audio assets.

Provide global mute, volume controls and persistent audio preferences across games.

Handle mobile browser audio restrictions correctly.

Avoid excessive or annoying sounds. Optimise asset sizes and reuse existing sounds where appropriate.

Branch: `feature/shared-audio`

## Phase 4 — Configurable move timers

Introduce reusable timers across applicable games.

Offer:
- 15 seconds.
- 30 seconds.
- 60 seconds.
- Unlimited, where appropriate.

Use 30 seconds as the initial recommended multiplayer default.

Requirements:
- Clearly visible countdown.
- Visual and audio warnings during the final five seconds.
- Authoritative multiplayer timer synchronisation.
- Prevent refreshes or reconnections from resetting timers.
- Prevent duplicate timeout actions.
- Animations must not unfairly consume decision time.
- Apply legal game-specific fallback actions when time expires.

For Tai Ti:
- Automatically pass when passing is legal.
- Automatically make a legal play when passing is prohibited.
- Preserve untimed card arrangement before the round begins.

Adapt timers to each game's rules instead of forcing identical mechanics.

Test timeout edge cases, bot turns, disconnections and reconnections.

Branch: `feature/shared-timers`

## Phase 5 — Tai Ti immersive tabletop redesign

Before implementation, conduct focused research into modern digital Big Two, poker, UNO and social tabletop games.

Research:
- First-person tabletop presentation.
- Player seating arrangements.
- Mobile card fanning and overlapping hands.
- Animated avatars.
- Lightweight 2D and 2.5D graphics.
- Touchscreen interactions.
- Mobile browser performance.

Use Sapu Semua! as the visual and functional benchmark.

Redesign Tai Ti to feel like actually sitting around a Malaysian mamak table playing cards with friends.

Requirements:
- First-person or slightly elevated tabletop perspective.
- Physical table with depth, shadows and subtle textures.
- Opponents naturally seated around the table.
- Local player's cards visible in the foreground.
- Current played combination clearly visible in the centre.
- Premium visual presentation consistent with Lepak Lah.
- Original Malaysian-inspired atmosphere.
- Avoid dashboard-style layouts filled with rectangular panels.

For three-player games, position two opponents opposite the local player.

For four-player games, position opponents on the left, opposite and right.

Always orient the table from the local player's perspective.

Reuse Sapu Semua!'s existing avatar selection system.

Preserve:
- Manual drag-and-drop card arrangement.
- Multi-card selection and grouping.
- Optional rank and suit sorting.
- Five-card combination inspection.
- Valid and invalid combination feedback.
- Ability to arrange cards while waiting.
- Manually arranged card order.

Prioritise portrait mobile gameplay.

Players must be able to see their own cards, opponents and current played cards together without repeatedly scrolling.

Keep Play and Pass within thumb reach. Respect mobile safe areas and prevent accidental scrolling during card dragging.

Prefer lightweight 2.5D graphics over a heavy 3D engine unless research demonstrates a meaningful advantage.

Do not implement complex character animations yet.

Branch: `feature/tai-ti-tabletop`

## Phase 6 — Animated player avatars

Enhance the approved Tai Ti tabletop layout with animated characters based on each player's chosen avatar.

Opponents must visibly hold their cards, with card backs facing the local player.

Display remaining card counts and clearly indicate the active player.

Create natural animations for:
- Holding cards.
- Looking at cards.
- Thinking.
- Receiving cards.
- Taking cards from their hand.
- Placing cards onto the table.
- Passing.
- Winning and losing.
- Spectating after finishing.
- Subtle idle movements and facial reactions.

Animations should make opponents feel alive rather than appearing as static profile pictures.

Keep animations lightweight, short and smooth.

Never expose hidden cards or reveal the strength of an opponent's hand through animations.

Prefer CSS, sprite-based animations or Web Animations API techniques.

Support reduced motion and mobile performance.

Branch: `feature/tai-ti-avatars`

## Phase 7 — Card shuffling, dealing and playing animations

Create reusable card animation components for Tai Ti and Sapu Semua!

Requirements:
- Satisfying animated deck shuffling before each round.
- Individual card dealing to each player.
- Selected cards lifting naturally from the hand.
- Played cards travelling from the correct player to the table.
- Clear display of played combinations.
- Completed tricks being cleared.
- Smooth transitions during consecutive bot turns.
- Synchronised sound effects.
- Ability to skip nonessential animations.

Preserve unbiased shuffle algorithms, correct card distribution and hidden information.

Keep cosmetic animations separate from authoritative game state.

Animations must not interfere with timers, manual card arrangement or multiplayer actions.

Optimise for mobile performance.

Branch: `feature/card-animations`

## Phase 8 — Gameplay and multiplayer reliability

Audit and test all affected games.

Preserve existing Malaysian Tai Ti rules, including:
- Three-player and four-player matches.
- Solo gameplay against bots.
- Minimum three total players.
- Bot filling when required.
- Three of Diamonds opening requirement.
- Extra card allocation to the Three of Diamonds holder in three-player games.
- Configurable three-card combination rules.
- Existing five-card combination rankings.
- Fair bots without access to opponents' hidden cards.
- Complete finishing-order progression.
- Spectator mode after finishing.

Tai Ti must continue until all finishing positions are determined, not end immediately after the first winner.

Test:
- Room creation and joining.
- Invitation links.
- Multiplayer synchronisation.
- Bot fairness.
- Disconnections and reconnections.
- Browser refreshes.
- Host disconnections and existing recovery limitations.
- Timer expiration.
- Duplicate action prevention.
- Chat isolation.
- Animation synchronisation.
- Hidden card information.
- Mobile portrait and landscape layouts.
- Desktop layouts.
- PWA caching.
- Performance and asset sizes.

Clearly distinguish automated tests, simulated tests and actual physical-device testing.

Fix confirmed critical defects without introducing unrelated features.

Branch: `feature/reliability-audit`

## Phase 9 — English, Manglish and cosmetic polishing

This phase may be delegated to LM Studio if my ChatGPT usage is exhausted.

Audit player-facing language across all games.

Fix issues such as:
- "You wins!" to "You win!"
- "1 cards" to "1 card".
- Correct dynamic winner announcements.
- Awkward English and unnatural Manglish.
- Excessively long instructions.
- Inconsistent terminology.

Also improve:
- Button spacing.
- Font readability.
- Dark mode contrast.
- Minor visual bugs.
- Animation timing.
- Sound volume.
- Unnecessary UI text.
- Unused CSS.

Maintain casual Malaysian English and natural Manglish.

Keep instructions short and easy to understand. Players should be able to learn as they play.

Do not change gameplay logic during cosmetic polishing.

If switching to LM Studio, create `docs/LOCAL_LLM_TASKS.md` with small independent tasks, exact file paths, acceptance criteria and relevant test commands.

Branch: `feature/final-polish`

## Phase 10 — Final review and publishing

Review all completed phases, including any changes made by a local LLM.

Check:
- Game fairness and correctness.
- Multiplayer reliability.
- Mobile usability.
- Performance.
- Hidden information security.
- Chat, audio and timers.
- Card and character animations.
- English and Manglish consistency.
- Unnecessary dependencies and duplicated code.
- PWA caching.

Run required regression tests.

Provide a concise final report containing:
- Completed features.
- Test results.
- Screenshots.
- Playable preview links where available.
- Known limitations.
- Remaining physical-device testing requirements.

Only merge into production and publish after my explicit approval.

Verify the live website after deployment.

# EXECUTION INSTRUCTIONS

Execute Phase 1 only for this session.

First, save this complete master plan and create the progress document.

Then implement the four-letter multiplayer room codes using the specified feature branch.

Run relevant tests and provide a concise implementation summary.

Update the progress document.

Stop after Phase 1. Do not begin Phase 2 or publish without my approval.

For subsequent sessions, read AGENTS.md, the master plan and progress document, then execute only the next incomplete approved phase.

Keep token usage efficient throughout development.