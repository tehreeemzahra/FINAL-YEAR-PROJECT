import { useState, type ComponentType } from 'react';
import { MailboxInterceptGame } from '../../mechanics/MailboxInterceptGame';
import { ChatSimulatorGame } from '../../mechanics/ChatSimulatorGame';
import { DragSortGame } from '../../mechanics/DragSortGame';
import { MemoryMatchGame } from '../../mechanics/MemoryMatchGame';
import { WebsiteCompareGame } from '../../mechanics/WebsiteCompareGame';
import { useLevelRunner } from '../../shell/useLevelRunner';
import { unlockAchievement, getAchievementForMechanic } from '../../achievementService';
import type { GameLevel, LevelCompleteStats, LevelMeta } from '../../types';

type LevelProps = {
  onBack: () => void;
  onComplete: (stats: LevelCompleteStats) => void;
};

export const SCAM_REWARDS = [
  'Jungle Alert Badge',
  'Name Trick Defender',
  'Authority Check Medal',
  'Text Shield Charm',
  'Call Guard Lantern',
  'Scam Safari Master Crown',
];

export const SCAM_META: LevelMeta[] = [
  {
    level: 1,
    title: 'Message Scam',
    concept: 'Scammers are flooding the city’s cyber mailbox with fake messages meant for kids.',
    summary:
      'Cyber Detective HQ needs you at the futuristic post office. Digital envelopes are flying toward the giant mailbox — stop the scam letters before they are delivered to children.',
    hint: 'Tap scam envelopes only. Let safe letters fly into the mailbox.',
    tips: [
      'Tap scam envelopes before they reach the mailbox',
      'Ignore safe letters',
      'Stop 5 scam letters to finish the mission',
    ],
    ageGroup: '6-8',
    reward: SCAM_REWARDS[0],
    mechanic: 'Mailbox Defense',
    instructionStyle: 'mission',
    missionHq: 'Cyber Detective HQ',
    missionObjective: 'Stop scam letters before they reach the cyber mailbox — tap only the dangerous envelopes.',
    missionSteps: [
      {
        title: 'Watch the flying mail',
        detail: 'Envelopes race toward the giant mailbox. Some are safe. Some are scams.',
      },
      {
        title: 'Tap the scam letters',
        detail: 'Stop fake prizes, urgent threats, weird links, unknown senders, and personal-info requests.',
      },
      {
        title: 'Let safe mail through',
        detail: 'Homework notes and real family messages can enter the mailbox. Do not tap those!',
      },
    ],
    warningSigns: [
      'Fake prizes',
      'Urgent deadlines',
      'Suspicious links',
      'Unknown senders',
      'Personal info requests',
    ],
  },
  {
    level: 2,
    title: 'Personal Trick',
    concept: 'Scammers build trust with friendly chat before asking for personal information.',
    summary: 'A chat that feels friendly can still be a trap — protect your secrets.',
    hint: 'Your name in a message does not prove it is real.',
    tips: ['Read the full conversation', 'Choose responses that protect your data', 'Never share OTP or passwords'],
    ageGroup: '7-9',
    reward: SCAM_REWARDS[1],
    mechanic: 'Social Chat Trap',
  },
  {
    level: 3,
    title: 'Authority Scam',
    concept: 'Fake police, bank, or school messages look official until you check carefully.',
    summary: 'Verify urgent “official” requests through trusted channels before you act.',
    hint: 'Real officials do not demand secrets in random messages.',
    tips: ['Sort each action into safe or unsafe', 'Fear and urgency are manipulation tools', 'Report fake authority messages'],
    ageGroup: '8-10',
    reward: SCAM_REWARDS[2],
    mechanic: 'Fake Official Office',
  },
  {
    level: 4,
    title: 'Text Message Scam',
    concept: 'SMS scams hide dangerous links and payment traps in short messages.',
    summary: 'Match each scam warning sign to what it really means.',
    hint: 'Match each scam sign to what it means.',
    tips: ['Flip cards to find matching pairs', 'Remember what makes SMS messages unsafe', 'Complete all 5 matches'],
    ageGroup: '8-10',
    reward: SCAM_REWARDS[3],
    mechanic: 'SMS Memory Challenge',
  },
  {
    level: 5,
    title: 'Phone Call Scam',
    concept: 'Real companies never ask for OTP, PIN, or passwords over the phone.',
    summary: 'Decide whether to answer, hang up, or get help on suspicious calls.',
    hint: 'Threats plus secret code requests = scam call.',
    tips: ['Listen to each caller scenario', 'Choose the safest response before time runs out', 'Verify with a trusted adult'],
    ageGroup: '9-11',
    reward: SCAM_REWARDS[4],
    mechanic: 'Incoming Call',
  },
  {
    level: 6,
    title: 'Fake Website',
    concept: 'Look-alike websites copy real pages but hide misspelled URLs and missing locks.',
    summary: 'Inspect URLs and page details to pick the site that is safe to trust.',
    hint: 'Compare URLs character by character.',
    tips: ['Study both website previews', 'Pick the legitimate site', 'Watch for misspelled URLs'],
    ageGroup: '9-11',
    reward: SCAM_REWARDS[5],
    mechanic: 'Cyber Detective Browser',
  },
];

export function ScamLevel1({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Mailbox Defense',
    subtitle: 'Stop scam letters',
    mechanic: 'Mailbox Defense',
    hint: SCAM_META[0].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (stats) => {
      const ach = getAchievementForMechanic('investigation');
      if (ach) await unlockAchievement(ach);
      onComplete(stats);
    },
  });

  return runner.wrap(
    <MailboxInterceptGame
      targetIntercepts={5}
      maxLives={3}
      onProgress={(caught) => setStep(caught + 1)}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function ScamLevel2({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Social Chat Trap',
    mechanic: 'Social Chat Trap',
    hint: SCAM_META[1].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (stats) => {
      const ach = getAchievementForMechanic('chat');
      if (ach) await unlockAchievement(ach);
      onComplete(stats);
    },
  });

  return runner.wrap(
    <ChatSimulatorGame
      nodes={[
        {
          id: 'n1',
          messages: [{ id: 'm1', from: 'them', text: 'Hi Aisha! We know your class. Open this secret exam file now before it expires.' }],
          choices: [
            { id: 'c1', text: 'Sure, here is my password too!', isSafe: false, explanation: 'Never share passwords — personal details do not make a message safe.' },
            { id: 'c2', text: 'I will ask my teacher in the official school app first.', isSafe: true, reply: 'Okay, but hurry!', explanation: 'Verifying through trusted channels is the right move.' },
          ],
        },
        {
          id: 'n2',
          messages: [{ id: 'm2', from: 'them', text: 'Aisha, friend in trouble! Send OTP now to help me log in.' }],
          choices: [
            { id: 'c3', text: 'Sending OTP right now!', isSafe: false, explanation: 'OTP codes must never be shared — even familiar names can be faked.' },
            { id: 'c4', text: 'I will call you on your saved number to verify.', isSafe: true, reply: 'Never mind then...', explanation: 'Verifying identity offline stops many impersonation scams.' },
          ],
        },
        {
          id: 'n3',
          messages: [{ id: 'm3', from: 'them', text: 'Haha you are funny 😄 Tell me your full address so I can mail you a surprise gift!' }],
          choices: [
            { id: 'c5', text: 'Okay, here is my home address.', isSafe: false, explanation: 'Friendly chat can still be a trap for personal details.' },
            { id: 'c6', text: 'I do not share my address with online strangers.', isSafe: true, reply: 'Come on, trust me…', explanation: 'Keeping personal details private blocks social engineering.' },
          ],
        },
        {
          id: 'n4',
          messages: [{ id: 'm4', from: 'them', text: 'I am new in your game clan. Add me as admin and share the clan password so we can “grow faster.”' }],
          choices: [
            { id: 'c7', text: 'Sure, here is the clan password.', isSafe: false, explanation: 'New contacts asking for admin access or passwords are a trust trick.' },
            { id: 'c8', text: 'No — only known leaders get access. I will ask the real admin.', isSafe: true, reply: 'Wow, so unfriendly.', explanation: 'Checking with known leaders stops takeover scams.' },
          ],
        },
        {
          id: 'n5',
          messages: [{ id: 'm5', from: 'them', text: 'You can trust me — I already know your nickname. Just confirm your birthday and parent phone for a “security check.”' }],
          choices: [
            { id: 'c9', text: 'Okay, birthday is… and parent number is…', isSafe: false, explanation: 'Knowing a nickname does not prove someone is safe.' },
            { id: 'c10', text: 'Stop. I will tell a trusted adult about this chat.', isSafe: true, reply: 'Fine, forget it.', explanation: 'Reporting pressure for personal info is the safe choice.' },
          ],
        },
      ]}
      onNodeComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function ScamLevel3({ onBack, onComplete }: LevelProps) {
  const runner = useLevelRunner({
    title: 'Fake Official Office',
    mechanic: 'Fake Official Office',
    hint: SCAM_META[2].hint,
    totalSteps: 1,
    currentStep: 1,
    onBack,
    onComplete: async (stats) => {
      const ach = getAchievementForMechanic('sort');
      if (ach) await unlockAchievement(ach);
      onComplete(stats);
    },
  });

  return runner.wrap(
    <DragSortGame
      safeLabel="Safe Action"
      unsafeLabel="Scam / Report"
      items={[
        { id: '1', label: 'Principal asks for student IDs via unknown email', bucket: 'unsafe', explanation: 'Urgent data requests from unknown channels are fake authority scams.' },
        { id: '2', label: 'Teacher posts homework in official class portal', bucket: 'safe', explanation: 'Expected updates in trusted school portals are normal.' },
        { id: '3', label: 'Officer demands immediate fine payment by message', bucket: 'unsafe', explanation: 'Fear and payment pressure indicate impersonation.' },
        { id: '4', label: 'School admin sends field trip form in verified app', bucket: 'safe', explanation: 'Verified school apps are trusted communication channels.' },
        { id: '5', label: 'Bank “security” chat asks for your PIN to stop a freeze', bucket: 'unsafe', explanation: 'Real banks never ask for PINs in random chats.' },
      ]}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function ScamLevel4({ onBack, onComplete }: LevelProps) {
  const runner = useLevelRunner({
    title: 'SMS Memory Challenge',
    mechanic: 'SMS Memory Challenge',
    hint: SCAM_META[3].hint,
    totalSteps: 1,
    currentStep: 1,
    onBack,
    onComplete: async (stats) => {
      const ach = getAchievementForMechanic('memory');
      if (ach) await unlockAchievement(ach);
      onComplete(stats);
    },
  });

  return runner.wrap(
    <MemoryMatchGame
      pairs={[
        { id: 'p1', term: 'Short suspicious link', definition: 'Unknown URLs in texts can steal data' },
        { id: 'p2', term: 'PIN request in SMS', definition: 'Legitimate services never ask for PINs by text' },
        { id: 'p3', term: 'Parcel fee trap', definition: 'Fake delivery fees trick people into paying' },
        { id: 'p4', term: 'Prize claim text', definition: 'Unsolicited win messages are usually scams' },
        { id: 'p5', term: 'Urgent bank alert', definition: 'Real banks use official apps, not random SMS pressure' },
      ]}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 15)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function ScamLevel5({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Incoming Call',
    mechanic: 'Incoming Call',
    hint: SCAM_META[4].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (stats) => {
      const ach = getAchievementForMechanic('chat');
      if (ach) await unlockAchievement(ach);
      onComplete(stats);
    },
  });

  return runner.wrap(
    <ChatSimulatorGame
      mode="phone"
      timeLimit={15}
      nodes={[
        {
          id: 'call1',
          timeLimit: 15,
          messages: [
            { id: 'c1', from: 'system', text: '📞 Incoming: Unknown number — "Bank Security"' },
            { id: 'c2', from: 'them', text: 'This is your bank. Tell me your OTP right now or we freeze your account.' },
          ],
          choices: [
            { id: 'hang', text: 'Hang up and tell a trusted adult', isSafe: true, explanation: 'Banks never ask for OTP on unsolicited calls.' },
            { id: 'share', text: 'Share OTP to fix account', isSafe: false, explanation: 'OTP codes must never be shared on phone calls.' },
          ],
        },
        {
          id: 'call2',
          timeLimit: 12,
          messages: [
            { id: 'c3', from: 'system', text: '📞 Incoming: Unknown number' },
            { id: 'c4', from: 'them', text: 'Pay quickly to keep your game account active or lose everything!' },
          ],
          choices: [
            { id: 'pay', text: 'Pay immediately', isSafe: false, explanation: 'Money pressure through unknown calls is a scam tactic.' },
            { id: 'block', text: 'Hang up and block the number', isSafe: true, explanation: 'Blocking scam callers protects you from repeat attempts.' },
          ],
        },
        {
          id: 'call3',
          timeLimit: 12,
          messages: [
            { id: 'c5', from: 'system', text: '📞 Incoming: +00 Unknown — "Police Hotline"' },
            { id: 'c6', from: 'them', text: 'This is the police. Stay on the line and read your ID number aloud.' },
          ],
          choices: [
            { id: 'read', text: 'Read my ID number now', isSafe: false, explanation: 'Real police do not demand ID numbers on surprise calls.' },
            { id: 'verify', text: 'Hang up and ask a parent to verify through official channels', isSafe: true, explanation: 'Verifying with adults and official channels is safer.' },
          ],
        },
        {
          id: 'call4',
          timeLimit: 12,
          messages: [
            { id: 'c7', from: 'system', text: '📞 Incoming: Private number' },
            { id: 'c8', from: 'them', text: 'Congrats! You won a phone. Just say your card number to claim shipping.' },
          ],
          choices: [
            { id: 'card', text: 'Give my card number', isSafe: false, explanation: 'Prize calls asking for card numbers are scams.' },
            { id: 'decline', text: 'Decline the call and ignore the prize claim', isSafe: true, explanation: 'Ignoring unexpected prize calls keeps you safe.' },
          ],
        },
        {
          id: 'call5',
          timeLimit: 10,
          messages: [
            { id: 'c9', from: 'system', text: '📞 Incoming: Unknown — "School Office"' },
            { id: 'c10', from: 'them', text: 'Your child will be suspended unless you pay a fine by card in the next 10 minutes.' },
          ],
          choices: [
            { id: 'panic', text: 'Pay the fine right away', isSafe: false, explanation: 'Fear plus instant payment requests signal a scam.' },
            { id: 'school', text: 'Hang up and contact the real school using a known number', isSafe: true, explanation: 'Always verify urgent school claims through known contacts.' },
          ],
        },
      ]}
      onNodeComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

const WEBSITE_ROUNDS = [
  {
    id: 'w1',
    prompt: 'Which game store website is safe to use?',
    left: {
      id: 'fake1',
      url: 'game-st0re-prize.net',
      title: 'MEGA PRIZES!!!',
      details: ['Misspelled URL', 'Urgent verify popup', 'Asks full password instantly'],
      isLegit: false,
      explanation: 'Misspelled URLs and instant password demands are fake site traps.',
    },
    right: {
      id: 'real1',
      url: 'store.officialgames.com',
      title: 'Official Game Store',
      details: ['Correct domain', 'Padlock HTTPS', 'Normal login flow'],
      isLegit: true,
      explanation: 'Trusted URLs from official sources with HTTPS are safer.',
    },
  },
  {
    id: 'w2',
    prompt: 'Which site should you leave immediately?',
    left: {
      id: 'scare',
      url: 'virus-alert-now.xyz',
      title: 'VIRUS DETECTED!',
      details: ['Scare pop-up', 'Demands card for cleaning', 'Not your antivirus app'],
      isLegit: false,
      explanation: 'Scare pop-ups asking for payment are scam websites.',
    },
    right: {
      id: 'library',
      url: 'library.school.edu',
      title: 'School Library Portal',
      details: ['Bookmarked URL', 'Known school domain', 'Normal book search'],
      isLegit: true,
      explanation: 'Bookmarked trusted school sites help avoid fake copies.',
    },
  },
  {
    id: 'w3',
    prompt: 'Which bank page looks legitimate?',
    left: {
      id: 'real3',
      url: 'https://secure.mybank.com/login',
      title: 'MyBank Sign In',
      details: ['HTTPS lock visible', 'Exact bank domain', 'No prize banners'],
      isLegit: true,
      explanation: 'Exact domains with HTTPS locks are safer signs.',
    },
    right: {
      id: 'fake3',
      url: 'http://mybank-secure-login.net',
      title: 'MyBank Secure!!!',
      details: ['No HTTPS lock', 'Extra words in domain', 'Flashing “verify now”'],
      isLegit: false,
      explanation: 'Missing locks and look-alike domains are fake bank pages.',
    },
  },
  {
    id: 'w4',
    prompt: 'Which shopping site is safer?',
    left: {
      id: 'fake4',
      url: 'amaz0n-deals-today.com',
      title: 'Amaz0n Mega Sale',
      details: ['Zero instead of O', 'Only cash-app payment', 'Countdown threats'],
      isLegit: false,
      explanation: 'Letter swaps and pressure countdowns mark fake shops.',
    },
    right: {
      id: 'real4',
      url: 'https://www.amazon.com',
      title: 'Amazon',
      details: ['Correct spelling', 'Familiar layout', 'HTTPS lock'],
      isLegit: true,
      explanation: 'Correct spelling and known domains are safer.',
    },
  },
  {
    id: 'w5',
    prompt: 'Which homework portal should you trust?',
    left: {
      id: 'real5',
      url: 'https://classroom.school.edu/math',
      title: 'Class Math Portal',
      details: ['School domain', 'Teacher name matches', 'No download scare'],
      isLegit: true,
      explanation: 'Official school domains with matching teacher info are trusted.',
    },
    right: {
      id: 'fake5',
      url: 'school-homework-free.ru/get',
      title: 'FREE Homework Answers',
      details: ['Odd country domain', 'Asks for school password', 'Pop-up malware warning'],
      isLegit: false,
      explanation: 'Odd domains asking for school passwords are fake portals.',
    },
  },
];

export function ScamLevel6({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Cyber Detective Browser',
    mechanic: 'Cyber Detective Browser',
    hint: SCAM_META[5].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });

  return runner.wrap(
    <WebsiteCompareGame
      rounds={WEBSITE_ROUNDS}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 20)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export const SCAM_LEVELS: Record<GameLevel, ComponentType<LevelProps>> = {
  1: ScamLevel1,
  2: ScamLevel2,
  3: ScamLevel3,
  4: ScamLevel4,
  5: ScamLevel5,
  6: ScamLevel6,
};
