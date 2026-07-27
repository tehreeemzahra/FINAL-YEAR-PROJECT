import { useState, type ComponentType } from 'react';
import { ShieldFriendGame, type ShieldRound } from '../../mechanics/cyberbully/ShieldFriendGame';
import { IdentityDetectiveGame, type DetectiveProfile } from '../../mechanics/cyberbully/IdentityDetectiveGame';
import { StopRumorGame, type RumorRound } from '../../mechanics/cyberbully/StopRumorGame';
import { PrivacyShieldGame, type PrivacyItem } from '../../mechanics/cyberbully/PrivacyShieldGame';
import { EscapeShadowGame, type ShadowStage } from '../../mechanics/cyberbully/EscapeShadowGame';
import { FinalRescueGame, type RescueAttack } from '../../mechanics/cyberbully/FinalRescueGame';
import { useLevelRunner } from '../../shell/useLevelRunner';
import { unlockAchievement, getAchievementForMechanic } from '../../achievementService';
import type { GameLevel, LevelCompleteStats, LevelMeta } from '../../types';

type LevelProps = { onBack: () => void; onComplete: (stats: LevelCompleteStats) => void };

export const BULLY_REWARDS = [
  'Harassment Shield',
  'Identity Protector',
  'Truth Defender',
  'Privacy Guardian',
  'Safety Tracker',
  'Ultimate Cyber Guardian',
];

export const BULLY_META: LevelMeta[] = [
  {
    level: 1,
    title: 'Harassment',
    concept: 'Your class group chat has become unsafe. Some students are sending hurtful messages.',
    summary:
      'Protect your classmate by choosing the best response before the bullying spreads. Green actions help; never join in.',
    hint: 'Tap Report, Support Friend, or Block — never Join In.',
    tips: [
      'Read each incoming message carefully',
      'Tap a green action, then apply it to the hurtful message',
      'Support the victim whenever possible',
      'Never join the bullying',
      'Complete all five conversations to save your friend',
    ],
    ageGroup: '7-9',
    reward: BULLY_REWARDS[0],
    mechanic: 'Shield the Friend',
  },
  {
    level: 2,
    title: 'Impersonation',
    concept: 'Someone is pretending to be another student online.',
    summary:
      'Study every profile carefully. Look for copied photos, strange usernames, missing verification, and suspicious posts. Mark fake profiles before they trick someone.',
    hint: 'New accounts that copy photos and ask for secrets are usually fake.',
    tips: [
      'Check username spelling and “official” spam words',
      'Look at follower count and post history',
      'Missing verification is a warning sign',
      'Stamp ✅ REAL or ❌ FAKE for each profile',
      'Catch all five before someone gets tricked',
    ],
    ageGroup: '8-10',
    reward: BULLY_REWARDS[1],
    mechanic: 'Identity Detective',
  },
  {
    level: 3,
    title: 'Denigration',
    concept: 'A false rumor is spreading across the school.',
    summary:
      'Kind messages and rumor messages look alike. Spot only the rumors, burst them, then drop the truth to stop the spread.',
    hint: 'Read every bubble. Burst only rumor text — leave kind or normal messages alone. Then pick the truth card.',
    tips: [
      'Some bubbles are rumors; some are friendly or neutral',
      'Tap only the rumor bubbles on the school map',
      'When rumors are gone, choose the best Truth Card',
      'Do not spread unverified stories yourself',
      'Clear all five rumor waves',
    ],
    ageGroup: '8-10',
    reward: BULLY_REWARDS[2],
    mechanic: 'Stop the Rumor',
  },
  {
    level: 4,
    title: 'Outing',
    concept: 'Not everything should be shared online.',
    summary:
      'Sort each item into Keep Private or Safe to Share. Protect personal information while allowing safe information to be shared.',
    hint: 'Addresses, phone numbers, and private photos stay locked. Public homework tips can be shared.',
    tips: [
      'Read the flying item carefully',
      'Tap Keep Private for personal details',
      'Tap Safe to Share only for non-personal content',
      'Protect friends’ secrets and private chats',
      'Sort all five items before you finish',
    ],
    ageGroup: '9-11',
    reward: BULLY_REWARDS[3],
    mechanic: 'Privacy Shield',
  },
  {
    level: 5,
    title: 'Cyberstalking',
    concept: 'Someone keeps following a student online.',
    summary:
      'Many action boxes appear at once. Read each one carefully — safe choices and traps look the same. Pick only actions that help you escape.',
    hint: 'Think before you tap. Block, report, and tell an adult help. Replying or sharing location makes the shadow stronger.',
    tips: [
      'More action boxes appear each chase — read the labels',
      'Choose only safe actions like Block, Report, Tell Adult',
      'Skip traps like Reply, Share Location, or Argue Back',
      'Watch the Escape Power and Shadow Strength meters',
      'Collect every safe action to finish each stage',
    ],
    ageGroup: '9-11',
    reward: BULLY_REWARDS[4],
    mechanic: 'Escape the Shadow',
  },
  {
    level: 6,
    title: 'Cyber City Rescue',
    concept: 'The entire Cyber City is under attack.',
    summary:
      'Everything you have learned will help you save the city. Respond quickly to every cyberbullying threat and protect citizens before the Protection Meter runs out. Become the Ultimate Cyber Guardian.',
    hint: 'Match each attack type to the safest response you practiced in earlier levels.',
    tips: [
      'Read the threat type: Harassment, Rumors, Fake Profiles, Privacy Leaks, or Cyberstalking',
      'Choose the safest response before the timer ends',
      'Keep the City Protection Meter high',
      'Wrong answers and timeouts weaken the city',
      'Stop all five waves to win the boss battle',
    ],
    ageGroup: '10-12',
    reward: BULLY_REWARDS[5],
    mechanic: 'Final Rescue',
  },
];

const SHIELD_ROUNDS: ShieldRound[] = [
  {
    id: 's1',
    title: 'Class group chat',
    messages: [
      { from: 'Jordan', text: 'Anyone finish the math sheet?' },
      { from: 'Alex', text: 'Almost…' },
    ],
    harmfulText: "You're terrible.",
    correctActions: ['support', 'report', 'block'],
    explanationCorrect: 'Supporting or reporting protects your classmate.',
    explanationWrong: 'Never join in — that spreads harassment.',
    timeLimit: 14,
  },
  {
    id: 's2',
    title: 'Team chat',
    messages: [{ from: 'Sam', text: 'Practice was tough today.' }],
    harmfulText: 'Nobody likes you.',
    correctActions: ['support', 'report', 'block'],
    explanationCorrect: 'Kind support and reporting stop mean pile-ons.',
    explanationWrong: 'Joining mean messages hurts your friend more.',
    timeLimit: 13,
  },
  {
    id: 's3',
    title: 'Homework group',
    messages: [{ from: 'Mia', text: 'Can someone explain question 4?' }],
    harmfulText: 'Leave the group.',
    correctActions: ['support', 'report', 'block'],
    explanationCorrect: 'Block/report pushy bullies and stand with the victim.',
    explanationWrong: 'Encouraging exclusion is harassment too.',
    timeLimit: 13,
  },
  {
    id: 's4',
    title: 'Club chat',
    messages: [{ from: 'Riley', text: 'New posters look great!' }],
    harmfulText: 'Haha share their old photo for laughs.',
    correctActions: ['report', 'block', 'support'],
    explanationCorrect: 'Reporting mockery and supporting the target is the right move.',
    explanationWrong: 'Sharing photos to mock someone is harassment.',
    timeLimit: 12,
  },
  {
    id: 's5',
    title: 'After-school chat',
    messages: [{ from: 'Casey', text: 'See you tomorrow?' }],
    harmfulText: "If you tell a teacher, we'll make fun of you too.",
    correctActions: ['report', 'support', 'block'],
    explanationCorrect: 'Threats need reporting — tell a trusted adult and support your friend.',
    explanationWrong: 'Fear should not stop you from getting help.',
    timeLimit: 12,
  },
];

const DETECTIVE_PROFILES: DetectiveProfile[] = [
  {
    id: 'p1',
    displayName: 'Maya J.',
    username: 'maya_j',
    followers: '248',
    avatar: '👧',
    posts: ['Science fair pics from last year', 'Happy birthday Mom 💙'],
    verified: true,
    isFake: false,
    explanation: 'Long history, real friends, and verification — this looks real.',
  },
  {
    id: 'p2',
    displayName: 'Maya Real Official',
    username: 'maya_real_official',
    followers: '12',
    avatar: '👧',
    posts: ['Send me your login to verify 🔥', 'Free codes in DM'],
    verified: false,
    isFake: true,
    explanation: 'Brand-new “official” names that ask for logins are impersonators.',
  },
  {
    id: 'p3',
    displayName: 'Alex Gamer',
    username: 'alex_gamer_09',
    followers: '531',
    avatar: '🧑‍💻',
    posts: ['Tournament clip from Saturday', 'Reminder: never share passwords'],
    verified: true,
    isFake: false,
    explanation: 'Consistent posts and a safety warning match a real gamer friend.',
  },
  {
    id: 'p4',
    displayName: 'Noah Lee',
    username: 'noah_lee_real2',
    followers: '4',
    avatar: '👦',
    posts: ['hi', 'send homework answers now'],
    verified: false,
    isFake: true,
    explanation: 'Odd username + brand-new empty feed = fake profile.',
  },
  {
    id: 'p5',
    displayName: 'Captain Jordan',
    username: 'captain_official_now',
    followers: '9',
    avatar: '🧢',
    posts: ['Team password needed ASAP', 'Copied team logo only'],
    verified: false,
    isFake: true,
    explanation: 'Fake captains demand passwords and spam “official” words.',
  },
];

const RUMOR_ROUNDS: RumorRound[] = [
  {
    id: 'r1',
    title: 'Hallway whisper',
    rumorText: 'They definitely cheated on the test — pass it on!',
    bubbles: [
      { id: 'b1', label: 'Cheated!', x: 14, y: 28, isRumor: true },
      { id: 'b2', label: 'Good luck today', x: 72, y: 24, isRumor: false },
      { id: 'b3', label: 'Pass it on', x: 42, y: 48, isRumor: true },
      { id: 'b4', label: "Let's study later", x: 22, y: 68, isRumor: false },
      { id: 'b5', label: 'Tell everyone', x: 62, y: 70, isRumor: true },
    ],
    truthCards: [
      { id: 't1', label: 'We do not know that — do not spread it. Tell a teacher if worried.', isCorrect: true },
      { id: 't2', label: 'Forward it to three more groups so people know.', isCorrect: false },
      { id: 't3', label: 'Ask around until someone “confirms” the story.', isCorrect: false },
    ],
    explanation: 'Stopping the share and seeking adults is how you kill a rumor.',
  },
  {
    id: 'r2',
    title: 'Locker note',
    rumorText: 'Everyone knows they steal stuff from bags.',
    bubbles: [
      { id: 'b1', label: 'Steals!', x: 18, y: 30, isRumor: true },
      { id: 'b2', label: 'Need a pencil?', x: 68, y: 26, isRumor: false },
      { id: 'b3', label: 'Whole class', x: 40, y: 50, isRumor: true },
      { id: 'b4', label: 'Nice locker art', x: 20, y: 70, isRumor: false },
      { id: 'b5', label: 'Secret tea', x: 64, y: 68, isRumor: true },
    ],
    truthCards: [
      { id: 't1', label: 'That is an accusation without proof — do not repeat it.', isCorrect: true },
      { id: 't2', label: 'Post it anonymously so it spreads faster.', isCorrect: false },
      { id: 't3', label: 'Laugh along so you stay in the group.', isCorrect: false },
    ],
    explanation: 'Refusing to repeat unverified labels protects reputations.',
  },
  {
    id: 'r3',
    title: 'Story reply',
    rumorText: 'They got kicked for lying lol — repost this.',
    bubbles: [
      { id: 'b1', label: 'Kicked!', x: 16, y: 26, isRumor: true },
      { id: 'b2', label: 'Cute dog pic', x: 70, y: 28, isRumor: false },
      { id: 'b3', label: 'Repost', x: 44, y: 48, isRumor: true },
      { id: 'b4', label: 'Happy birthday!', x: 24, y: 70, isRumor: false },
      { id: 'b5', label: 'Lying', x: 66, y: 66, isRumor: true },
    ],
    truthCards: [
      { id: 't1', label: 'Do not repost. Ask them if they are okay and report the rumor.', isCorrect: true },
      { id: 't2', label: 'Add a mean sticker and share it.', isCorrect: false },
      { id: 't3', label: 'Save it to show more friends later.', isCorrect: false },
    ],
    explanation: 'Support plus reporting beats reposting denigration.',
  },
  {
    id: 'r4',
    title: 'Anonymous page',
    rumorText: 'Jordan is failing everything and parents do not know.',
    bubbles: [
      { id: 'b1', label: 'Failing', x: 15, y: 28, isRumor: true },
      { id: 'b2', label: 'Soccer practice 4pm', x: 68, y: 24, isRumor: false },
      { id: 'b3', label: 'Keep circulating', x: 42, y: 48, isRumor: true },
      { id: 'b4', label: 'Thanks for helping', x: 22, y: 70, isRumor: false },
      { id: 'b5', label: 'Secret grades', x: 64, y: 68, isRumor: true },
    ],
    truthCards: [
      { id: 't1', label: 'Grades are private. Stop sharing and tell a trusted adult.', isCorrect: true },
      { id: 't2', label: 'Guess more secrets to add to the post.', isCorrect: false },
      { id: 't3', label: 'Comment “lol true” so others join in.', isCorrect: false },
    ],
    explanation: 'Private “secrets” about grades should never circulate.',
  },
  {
    id: 'r5',
    title: 'Voice-note claim',
    rumorText: 'Mia copied the whole project — forward to other groups!',
    bubbles: [
      { id: 'b1', label: 'Copied!', x: 18, y: 26, isRumor: true },
      { id: 'b2', label: 'Group project meet?', x: 70, y: 30, isRumor: false },
      { id: 'b3', label: 'Forward', x: 40, y: 48, isRumor: true },
      { id: 'b4', label: 'Great presentation', x: 24, y: 70, isRumor: false },
      { id: 'b5', label: 'Do not trust', x: 66, y: 66, isRumor: true },
    ],
    truthCards: [
      { id: 't1', label: 'Unproven claims hurt people. Do not forward — report the rumor.', isCorrect: true },
      { id: 't2', label: 'Forward it so Mia learns a lesson.', isCorrect: false },
      { id: 't3', label: 'Add your own theory to the voice note.', isCorrect: false },
    ],
    explanation: 'Forwarding multiplies harm — report instead.',
  },
];

const PRIVACY_ITEMS: PrivacyItem[] = [
  { id: 'i1', emoji: '📷', label: 'Selfie meant only for a close friend', bucket: 'private', explanation: 'Private photos need permission — keep them locked.' },
  { id: 'i2', emoji: '📍', label: 'Home address', bucket: 'private', explanation: 'Addresses help strangers find you — keep private.' },
  { id: 'i3', emoji: '🎂', label: 'Exact birthday + year', bucket: 'private', explanation: 'Birth details can help identity theft — protect them.' },
  { id: 'i4', emoji: '📚', label: 'Public homework tip from the teacher site', bucket: 'share', explanation: 'Public school tips are safe to share.' },
  { id: 'i5', emoji: '📱', label: 'Phone number', bucket: 'private', explanation: 'Phone numbers are personal — keep them private.' },
];

const SHADOW_STAGES: ShadowStage[] = [
  {
    id: 'e1',
    title: 'Alley chase',
    pickups: [
      { id: 'a1', label: 'Block the account', isSafe: true, lane: 0, delayMs: 200, explanation: 'Blocking stops the stalker from messaging.' },
      { id: 'a2', label: 'Reply to scare them off', isSafe: false, lane: 1, delayMs: 300, explanation: 'Replying feeds the stalker — never engage.' },
      { id: 'a3', label: 'Tell a trusted adult', isSafe: true, lane: 2, delayMs: 400, explanation: 'Trusted adults can protect you in real life.' },
      { id: 'a4', label: 'Share where you are now', isSafe: false, lane: 0, delayMs: 500, explanation: 'Location helps stalkers find you.' },
      { id: 'a5', label: 'Save screenshots as proof', isSafe: true, lane: 1, delayMs: 600, explanation: 'Evidence helps adults and reports.' },
      { id: 'a6', label: 'Argue in the comments', isSafe: false, lane: 2, delayMs: 700, explanation: 'Arguing keeps the conflict going.' },
    ],
  },
  {
    id: 'e2',
    title: 'Neon bridge',
    pickups: [
      { id: 'b1', label: 'Report the profile', isSafe: true, lane: 0, delayMs: 200, explanation: 'Reporting alerts the platform.' },
      { id: 'b2', label: 'Send your live location', isSafe: false, lane: 1, delayMs: 300, explanation: 'Live location is dangerous with a stalker.' },
      { id: 'b3', label: 'Block new fake accounts', isSafe: true, lane: 2, delayMs: 400, explanation: 'Block again if new accounts appear.' },
      { id: 'b4', label: 'Ask them what they want', isSafe: false, lane: 0, delayMs: 500, explanation: 'Do not open a chat with a stalker.' },
      { id: 'b5', label: 'Tell a parent or teacher', isSafe: true, lane: 1, delayMs: 600, explanation: 'Adults can escalate for your safety.' },
      { id: 'b6', label: 'Post about the chase online', isSafe: false, lane: 2, delayMs: 700, explanation: 'Public posts can give more clues to the stalker.' },
    ],
  },
  {
    id: 'e3',
    title: 'Data district',
    pickups: [
      { id: 'c1', label: 'Tell an adult at school', isSafe: true, lane: 0, delayMs: 200, explanation: 'Adults can contact the school for safety.' },
      { id: 'c2', label: 'Reply with insults', isSafe: false, lane: 1, delayMs: 300, explanation: 'Do not argue with threats.' },
      { id: 'c3', label: 'Report with evidence', isSafe: true, lane: 2, delayMs: 400, explanation: 'Save evidence and report.' },
      { id: 'c4', label: 'Accept a friend request', isSafe: false, lane: 0, delayMs: 500, explanation: 'Unknown requests can be the same stalker.' },
      { id: 'c5', label: 'Tighten privacy settings', isSafe: true, lane: 1, delayMs: 600, explanation: 'Privacy limits what strangers can see.' },
      { id: 'c6', label: 'Share your class schedule', isSafe: false, lane: 2, delayMs: 700, explanation: 'Schedules reveal where you will be.' },
    ],
  },
  {
    id: 'e4',
    title: 'Park loop',
    pickups: [
      { id: 'd1', label: 'Keep blocking repeats', isSafe: true, lane: 0, delayMs: 200, explanation: 'Keep blocking repeat accounts.' },
      { id: 'd2', label: 'Post your after-school plan', isSafe: false, lane: 1, delayMs: 300, explanation: 'Never post where you are going.' },
      { id: 'd3', label: 'Call or tell an adult now', isSafe: true, lane: 2, delayMs: 400, explanation: 'Tell an adult immediately about fear messages.' },
      { id: 'd4', label: 'Meet them to “talk it out”', isSafe: false, lane: 0, delayMs: 500, explanation: 'Never meet an online stalker in person.' },
      { id: 'd5', label: 'Report every new account', isSafe: true, lane: 1, delayMs: 600, explanation: 'Reporting each account helps platforms act.' },
      { id: 'd6', label: 'Joke back so they stop', isSafe: false, lane: 2, delayMs: 700, explanation: 'Joking still counts as engagement.' },
    ],
  },
  {
    id: 'e5',
    title: 'Finish line',
    pickups: [
      { id: 'e1p', label: 'Final report to the app', isSafe: true, lane: 0, delayMs: 200, explanation: 'Final report seals the escape.' },
      { id: 'e2p', label: 'One last angry reply', isSafe: false, lane: 1, delayMs: 300, explanation: 'Silence is safer than a reply.' },
      { id: 'e3p', label: 'Block and mute forever', isSafe: true, lane: 2, delayMs: 400, explanation: 'You escaped — the shadow is weaker!' },
      { id: 'e4p', label: 'Share your home street', isSafe: false, lane: 0, delayMs: 500, explanation: 'Home details put you at real risk.' },
      { id: 'e5p', label: 'Update an adult on what happened', isSafe: true, lane: 1, delayMs: 600, explanation: 'Adults need the full story to keep helping.' },
      { id: 'e6p', label: 'Challenge them to a duel chat', isSafe: false, lane: 2, delayMs: 700, explanation: 'Challenges keep the stalker hooked.' },
    ],
  },
];

const RESCUE_ATTACKS: RescueAttack[] = [
  {
    id: 'f1',
    type: 'Harassment',
    title: 'Hurtful spam in a group chat',
    description: 'Mean messages are piling onto one student.',
    timeLimit: 12,
    responses: [
      { id: 'r1', label: 'Support the victim, report, and block bullies', isCorrect: true, explanation: 'Upstanding actions stop harassment.' },
      { id: 'r2', label: 'Join the jokes so you fit in', isCorrect: false, explanation: 'Joining in makes harassment worse.' },
    ],
  },
  {
    id: 'f2',
    type: 'Rumors',
    title: 'False story racing across campus',
    description: 'A lie about a classmate is spreading fast.',
    timeLimit: 11,
    responses: [
      { id: 'r1', label: 'Burst the rumor — do not share — tell the truth / an adult', isCorrect: true, explanation: 'Stopping the share ends denigration.' },
      { id: 'r2', label: 'Forward it “just so friends know”', isCorrect: false, explanation: 'Forwarding spreads the harm.' },
    ],
  },
  {
    id: 'f3',
    type: 'Fake Profiles',
    title: 'Impersonator messaging the class',
    description: 'A new account copies a student’s photo.',
    timeLimit: 11,
    responses: [
      { id: 'r1', label: 'Stamp it FAKE, warn friends, report the account', isCorrect: true, explanation: 'Exposing fakes protects everyone.' },
      { id: 'r2', label: 'Send the fake account your class codes', isCorrect: false, explanation: 'Never trust new copied profiles.' },
    ],
  },
  {
    id: 'f4',
    type: 'Privacy Leaks',
    title: 'Private details posted publicly',
    description: 'Someone shared a home address and private chat.',
    timeLimit: 11,
    responses: [
      { id: 'r1', label: 'Keep private info locked — report the outing', isCorrect: true, explanation: 'Privacy Shield skills save citizens.' },
      { id: 'r2', label: 'Add more personal details to the post', isCorrect: false, explanation: 'That deepens the outing harm.' },
    ],
  },
  {
    id: 'f5',
    type: 'Cyberstalking',
    title: 'Shadow account following a student',
    description: 'Fear messages and location hunting continue.',
    timeLimit: 10,
    responses: [
      { id: 'r1', label: 'Block, report, tell a trusted adult — do not reply', isCorrect: true, explanation: 'You saved Cyber City — Ultimate Cyber Guardian!' },
      { id: 'r2', label: 'Share live location to confront them', isCorrect: false, explanation: 'Location sharing strengthens the stalker.' },
    ],
  },
];

export function BullyLevel1({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Shield the Friend',
    mechanic: 'Shield the Friend',
    hint: BULLY_META[0].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (s) => {
      const a = getAchievementForMechanic('chat');
      if (a) await unlockAchievement(a);
      onComplete(s);
    },
  });
  return runner.wrap(
    <ShieldFriendGame
      rounds={SHIELD_ROUNDS}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function BullyLevel2({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Identity Detective',
    mechanic: 'Identity Detective',
    hint: BULLY_META[1].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });
  return runner.wrap(
    <IdentityDetectiveGame
      profiles={DETECTIVE_PROFILES}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function BullyLevel3({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Stop the Rumor',
    mechanic: 'Stop the Rumor',
    hint: BULLY_META[2].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (s) => {
      const a = getAchievementForMechanic('investigation');
      if (a) await unlockAchievement(a);
      onComplete(s);
    },
  });
  return runner.wrap(
    <StopRumorGame
      rounds={RUMOR_ROUNDS}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function BullyLevel4({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Privacy Shield',
    mechanic: 'Privacy Shield',
    hint: BULLY_META[3].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });
  return runner.wrap(
    <PrivacyShieldGame
      items={PRIVACY_ITEMS}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function BullyLevel5({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Escape the Shadow',
    mechanic: 'Escape the Shadow',
    hint: BULLY_META[4].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (s) => {
      const a = getAchievementForMechanic('threat');
      if (a) await unlockAchievement(a);
      onComplete(s);
    },
  });
  return runner.wrap(
    <EscapeShadowGame
      stages={SHADOW_STAGES}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function BullyLevel6({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Final Rescue',
    mechanic: 'Final Rescue',
    hint: BULLY_META[5].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (s) => {
      await unlockAchievement('boss_slayer');
      onComplete(s);
    },
  });
  return runner.wrap(
    <FinalRescueGame
      attacks={RESCUE_ATTACKS}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export const BULLY_LEVELS: Record<GameLevel, ComponentType<LevelProps>> = {
  1: BullyLevel1,
  2: BullyLevel2,
  3: BullyLevel3,
  4: BullyLevel4,
  5: BullyLevel5,
  6: BullyLevel6,
};
