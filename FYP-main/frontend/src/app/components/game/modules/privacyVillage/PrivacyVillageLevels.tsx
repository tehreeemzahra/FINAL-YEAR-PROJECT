import { useState, type ComponentType } from 'react';
import { SequencePuzzleGame } from '../../mechanics/SequencePuzzleGame';
import { PermissionToggleGame } from '../../mechanics/PermissionToggleGame';
import { WebsiteCompareGame } from '../../mechanics/WebsiteCompareGame';
import { PasswordBuilderGame } from '../../mechanics/PasswordBuilderGame';
import { RedactionGame } from '../../mechanics/RedactionGame';
import { NetworkPickerGame } from '../../mechanics/RedactionGame';
import { useLevelRunner } from '../../shell/useLevelRunner';
import { unlockAchievement, getAchievementForMechanic } from '../../achievementService';
import type { GameLevel, LevelCompleteStats, LevelMeta } from '../../types';

type LevelProps = { onBack: () => void; onComplete: (stats: LevelCompleteStats) => void };

export const PRIVACY_REWARDS = ['Data Defender', 'Tracker Blocker', 'Identity Shield', 'Password Guardian', 'Safe Sharer Medal', 'Secure WiFi Crown'];

export const PRIVACY_META: LevelMeta[] = [
  { level: 1, title: 'Data Breach', concept: 'When private info leaks online, get help and lock down accounts quickly.', summary: 'If accounts leak: tell a trusted adult first, then change passwords and stay alert.', hint: 'Easy rule: telling a trusted adult is always step 1 (it stays locked). Put the other three steps in order under it.', tips: ['#1 is always tell a trusted adult', 'Then change the password', 'Then check for strange logins', 'Never share a leaked password'], ageGroup: '7-9', reward: PRIVACY_REWARDS[0], mechanic: 'Breach Response Timeline' },
  { level: 2, title: 'Tracking & Surveillance', concept: 'Apps may track you — only grant permissions they truly need.', summary: 'Review app permissions and disable unnecessary tracking.', hint: 'Puzzle games should not need your camera and contacts.', tips: ['Toggle each permission on or off', 'Keep only what the app needs', 'Approve when settings look safe', 'Review all 5 apps carefully'], ageGroup: '8-10', reward: PRIVACY_REWARDS[1], mechanic: 'Permission Control' },
  { level: 3, title: 'Identity Theft', concept: 'Fake accounts copy photos and names to impersonate you.', summary: 'Report fake accounts and warn trusted adults when someone copies your identity.', hint: 'Compare profiles carefully for impersonation signs.', tips: ['Study both profile previews', 'Spot the fake impersonator', 'Report suspicious accounts', 'Answer all 5 comparison questions'], ageGroup: '8-10', reward: PRIVACY_REWARDS[2], mechanic: 'Profile Detective' },
  { level: 4, title: 'Weak Passwords', concept: 'Reused simple passwords are easy for attackers to guess.', summary: 'Build long unique passwords with mixed character types.', hint: 'Meet all five password rules to lock in.', tips: ['Tap tiles to build your password', 'Include upper, lower, number, symbol', 'Make it at least 8 characters'], ageGroup: '8-10', reward: PRIVACY_REWARDS[3], mechanic: 'Password Construction' },
  { level: 5, title: 'Oversharing Online', concept: 'Too much personal detail in posts helps strangers find and target you.', summary: 'Blur private details like phone numbers and addresses before sharing.', hint: 'Tap to blur anything that reveals private info.', tips: ['Find private details in the post', 'Blur them before sharing', 'Submit when all private info is hidden', 'Protect all 5 posts'], ageGroup: '9-11', reward: PRIVACY_REWARDS[4], mechanic: 'Photo Redaction' },
  { level: 6, title: 'Unsecured Public WiFi', concept: 'Open WiFi networks can let others spy on your data.', summary: 'Use trusted networks for sensitive logins and avoid fake hotspot names.', hint: 'Open networks with odd names are risky.', tips: ['Compare available networks', 'Pick the safest connection', 'Avoid logging into banks on open WiFi', 'Choose wisely in all 5 places'], ageGroup: '9-11', reward: PRIVACY_REWARDS[5], mechanic: 'Network Picker' },
];

const LEVEL1_QUESTIONS = [
  {
    title: 'Oh no — an account leaked! What order keeps you safest?',
    steps: [
      { id: 's1', label: 'Tell a trusted parent or teacher', order: 1 },
      { id: 's2', label: 'Change the leaked password', order: 2 },
      { id: 's3', label: 'Check for strange login alerts', order: 3 },
      { id: 's4', label: 'Do not share the old password with anyone', order: 4 },
    ],
  },
  {
    title: 'Your school email password may have leaked. Safest order?',
    steps: [
      { id: 'a1', label: 'Tell a parent or school helper', order: 1 },
      { id: 'a2', label: 'Make a new school email password', order: 2 },
      { id: 'a3', label: 'Sign out of shared computers', order: 3 },
      { id: 'a4', label: 'Watch for weird emails from your account', order: 4 },
    ],
  },
  {
    title: 'A game site was hacked. Put the safe steps in order.',
    steps: [
      { id: 'b1', label: 'Ask a trusted adult for help', order: 1 },
      { id: 'b2', label: 'Change the game password', order: 2 },
      { id: 'b3', label: 'Turn on extra login protection if you can', order: 3 },
      { id: 'b4', label: 'Do not reuse the old password', order: 4 },
    ],
  },
  {
    title: 'Your photo app sent a breach warning. Best order?',
    steps: [
      { id: 'c1', label: 'Tell a parent about the warning', order: 1 },
      { id: 'c2', label: 'Change the photo-app password', order: 2 },
      { id: 'c3', label: 'Check recent logins and devices', order: 3 },
      { id: 'c4', label: 'Ignore fake “support” links asking for the password', order: 4 },
    ],
  },
  {
    title: 'A chat app had a leak. What should you do, in order?',
    steps: [
      { id: 'd1', label: 'Talk to a trusted adult first', order: 1 },
      { id: 'd2', label: 'Update the chat password', order: 2 },
      { id: 'd3', label: 'Change any other app that used the same password', order: 3 },
      { id: 'd4', label: 'Never send the leaked password to strangers', order: 4 },
    ],
  },
];

const LEVEL2_QUESTIONS = [
  {
    appName: 'Puzzle Quest Lite',
    permissions: [
      { id: 'loc', name: 'Location (always)', description: 'Tracks where you go', needed: false, explanation: 'A puzzle game does not need constant location tracking.' },
      { id: 'cam', name: 'Camera', description: 'Access your camera', needed: false, explanation: 'Camera access is unnecessary for a simple puzzle game.' },
      { id: 'stor', name: 'Storage', description: 'Save game progress', needed: true, explanation: 'Saving progress is a reasonable permission for games.' },
      { id: 'cont', name: 'Contacts', description: 'Read your contacts', needed: false, explanation: 'Contacts access is a major privacy risk for puzzle games.' },
    ],
  },
  {
    appName: 'Flashlight Pro',
    permissions: [
      { id: 'mic', name: 'Microphone', description: 'Record audio anytime', needed: false, explanation: 'A flashlight app has no reason to record your voice.' },
      { id: 'flash', name: 'Flash / light control', description: 'Turn the phone light on', needed: true, explanation: 'Controlling the light is the core job of a flashlight app.' },
      { id: 'loc2', name: 'Precise location', description: 'Track your exact place', needed: false, explanation: 'Location tracking is unnecessary for a basic flashlight.' },
      { id: 'cont2', name: 'Contacts', description: 'Upload your contacts', needed: false, explanation: 'Contacts access is a privacy risk and not needed here.' },
    ],
  },
  {
    appName: 'Class Notes Cam',
    permissions: [
      { id: 'cam2', name: 'Camera', description: 'Take photos of homework', needed: true, explanation: 'A notes camera app needs the camera to capture pages.' },
      { id: 'stor2', name: 'Photos storage', description: 'Save note pictures', needed: true, explanation: 'Saving photos is needed so your notes are not lost.' },
      { id: 'sms', name: 'Read SMS messages', description: 'Read all text messages', needed: false, explanation: 'Reading SMS is excessive and risky for a notes app.' },
      { id: 'call', name: 'Phone calls', description: 'Make calls in the background', needed: false, explanation: 'A notes app should never need to place phone calls.' },
    ],
  },
  {
    appName: 'Weather Buddy',
    permissions: [
      { id: 'loc3', name: 'Location (while using)', description: 'Show weather near you', needed: true, explanation: 'Local weather can reasonably use location while you open the app.' },
      { id: 'cam3', name: 'Camera', description: 'Access camera anytime', needed: false, explanation: 'Weather forecasts do not require camera access.' },
      { id: 'cont3', name: 'Contacts', description: 'Share weather with contacts', needed: false, explanation: 'Contacts access is not required for checking the weather.' },
      { id: 'notif', name: 'Notifications', description: 'Alert you about storms', needed: true, explanation: 'Storm alerts are a useful, expected weather permission.' },
    ],
  },
  {
    appName: 'Draw & Doodle Free',
    permissions: [
      { id: 'stor3', name: 'Storage', description: 'Save your drawings', needed: true, explanation: 'Saving artwork is a normal need for a drawing app.' },
      { id: 'loc4', name: 'Location (always)', description: 'Track you all day', needed: false, explanation: 'A doodle app should not track your location all day.' },
      { id: 'mic2', name: 'Microphone', description: 'Listen in the background', needed: false, explanation: 'Background microphone access is unnecessary and invasive.' },
      { id: 'cal', name: 'Calendar', description: 'Read all calendar events', needed: false, explanation: 'Calendar access is not needed to draw pictures.' },
    ],
  },
];

const LEVEL3_ROUNDS = [
  {
    id: 'profile',
    prompt: 'Which profile is likely the real account vs an impersonator?',
    left: { id: 'fake', url: 'social.app/@aisha_official_free', title: '@aisha_official_free', details: ['Created yesterday', 'Asks friends for money', 'Copied profile photo'], isLegit: false, explanation: 'New accounts asking for money while copying photos are impersonators.' },
    right: { id: 'real', url: 'social.app/@aisha_k', title: '@aisha_k', details: ['Years of normal posts', 'Friends you recognize', 'No money requests'], isLegit: true, explanation: 'Long history with known friends indicates the real account.' },
  },
  {
    id: 'profile2',
    prompt: 'Someone claims to be your teammate online. Which account looks real?',
    left: { id: 'real2', url: 'team.app/jordan.plays', title: 'jordan.plays', details: ['Same username for 2 years', 'Posts match team photos', 'Never asks for passwords'], isLegit: true, explanation: 'Consistent history and no password requests point to the real teammate.' },
    right: { id: 'fake2', url: 'team.app/jordan_plays_real', title: 'jordan_plays_real', details: ['Joined today', 'DMs asking for login codes', 'Only one copied selfie'], isLegit: false, explanation: 'Brand-new accounts begging for login codes are impersonators.' },
  },
  {
    id: 'profile3',
    prompt: 'Two profiles use your cousin’s name. Which one is safer to trust?',
    left: { id: 'fake3', url: 'chat.app/sam_family_help', title: 'Sam_Family_Help', details: ['Zero mutual friends', 'Wants gift cards urgently', 'Odd spelling in messages'], isLegit: false, explanation: 'Urgent gift-card asks from unknown profiles are identity scams.' },
    right: { id: 'real3', url: 'chat.app/sam.k', title: 'sam.k', details: ['Family contacts already connected', 'Old shared photos', 'Calls instead of asking for money'], isLegit: true, explanation: 'Real relatives usually share history and do not demand gift cards.' },
  },
  {
    id: 'profile4',
    prompt: 'A “teacher helper” account messages your class. Which is fake?',
    left: { id: 'fake4', url: 'school.chat/mslee_grades_now', title: 'MsLee_Grades_Now', details: ['Not on the school list', 'Asks for student IDs in DMs', 'Created this week'], isLegit: false, explanation: 'Fake helper accounts often demand IDs outside official channels.' },
    right: { id: 'real4', url: 'school.chat/ms.lee', title: 'ms.lee', details: ['School-verified badge', 'Posts only in class group', 'Known from parent night'], isLegit: true, explanation: 'Verified school accounts used in official groups are more trustworthy.' },
  },
  {
    id: 'profile5',
    prompt: 'Which gaming profile is the impersonator?',
    left: { id: 'real5', url: 'game.app/nova_runner', title: 'nova_runner', details: ['Season ranking history', 'Friends from your squad', 'Warns about scam links'], isLegit: true, explanation: 'Long ranking history with known squad friends looks genuine.' },
    right: { id: 'fake5', url: 'game.app/nova_runner_gift', title: 'nova_runner_gift', details: ['Offers free skins for passwords', 'Nearly identical name', 'Empty play history'], isLegit: false, explanation: 'Gift tricks plus empty history are classic impersonation signs.' },
  },
];

const LEVEL5_QUESTIONS = [
  {
    imageTitle: 'Park selfie',
    zones: [
      { id: 'z1', label: 'House number in background', isPrivate: true, explanation: 'Addresses should be blurred before posting.' },
      { id: 'z2', label: 'Your hobby (drawing)', isPrivate: false, explanation: 'Sharing hobbies without private details is fine.' },
      { id: 'z3', label: 'Phone number on screen', isPrivate: true, explanation: 'Phone numbers must never be public.' },
      { id: 'z4', label: 'School name tag', isPrivate: true, explanation: 'School identifiers help strangers find you.' },
    ],
  },
  {
    imageTitle: 'Birthday party story',
    zones: [
      { id: 'a1', label: 'Full home address on the cake box', isPrivate: true, explanation: 'Home addresses should stay private online.' },
      { id: 'a2', label: 'Party theme decorations', isPrivate: false, explanation: 'Fun decorations without personal details are okay to share.' },
      { id: 'a3', label: 'Guest phone number on a note', isPrivate: true, explanation: 'Other people’s phone numbers must not be posted.' },
      { id: 'a4', label: 'Smiling friends (faces only)', isPrivate: false, explanation: 'A normal group smile without private info can be fine with permission.' },
    ],
  },
  {
    imageTitle: 'Team win photo',
    zones: [
      { id: 'b1', label: 'Student ID hanging from a bag', isPrivate: true, explanation: 'ID cards reveal personal school information.' },
      { id: 'b2', label: 'Trophy and team mascot', isPrivate: false, explanation: 'Celebrating a win without private details is usually safe.' },
      { id: 'b3', label: 'Parent’s car license plate', isPrivate: true, explanation: 'License plates can help strangers track a family.' },
      { id: 'b4', label: 'Practice schedule with exact times + field gate code', isPrivate: true, explanation: 'Schedules plus entry codes make it easier for strangers to find you.' },
    ],
  },
  {
    imageTitle: 'New desk setup post',
    zones: [
      { id: 'c1', label: 'Colorful LED lights', isPrivate: false, explanation: 'Sharing room style without personal data is fine.' },
      { id: 'c2', label: 'Mail with your full name and street', isPrivate: true, explanation: 'Mail shows identity and address — blur it.' },
      { id: 'c3', label: 'Sticky note with WiFi password', isPrivate: true, explanation: 'WiFi passwords should never appear in public photos.' },
      { id: 'c4', label: 'Favorite game poster', isPrivate: false, explanation: 'Game posters alone do not reveal private contact details.' },
    ],
  },
  {
    imageTitle: 'After-school vlog thumbnail',
    zones: [
      { id: 'd1', label: 'Bus route number + stop name', isPrivate: true, explanation: 'Travel routes help strangers guess where you wait.' },
      { id: 'd2', label: 'Funny sticker on your laptop', isPrivate: false, explanation: 'Stickers without personal data are usually okay.' },
      { id: 'd3', label: 'Medical appointment card with date', isPrivate: true, explanation: 'Medical details are private and should stay offline.' },
      { id: 'd4', label: 'Classroom door with room + school logo', isPrivate: true, explanation: 'Exact school location clues can put you at risk.' },
    ],
  },
];

const LEVEL6_QUESTIONS = [
  {
    prompt: 'You need to check homework online at a café. Which network is safest?',
    networks: [
      { id: 'n1', name: 'Free_WiFi_NoPassword', secure: false, signal: 4, explanation: 'Open WiFi with no password lets others spy on your data.' },
      { id: 'n2', name: 'Cafe_Official_Guest', secure: true, signal: 3, explanation: 'Official guest networks with passwords are safer than random open networks.' },
      { id: 'n3', name: 'Cafe_Free_WiFi-2', secure: false, signal: 4, explanation: 'Similar-looking fake hotspot names are a common trick.' },
    ],
  },
  {
    prompt: 'You are at the airport and need to message a parent. Which network should you choose?',
    networks: [
      { id: 'a1', name: 'Airport_Free_Open', secure: false, signal: 4, explanation: 'Open airport WiFi is risky for personal messages.' },
      { id: 'a2', name: 'AIRPORT-GUEST-SECURE', secure: true, signal: 3, explanation: 'Official secured guest WiFi is a safer public option.' },
      { id: 'a3', name: 'FreeAirportWiFi_Login', secure: false, signal: 5, explanation: 'Look-alike open hotspots can be traps even with strong signal.' },
    ],
  },
  {
    prompt: 'At the library, you want to download a school worksheet. Safest network?',
    networks: [
      { id: 'b1', name: 'Library_Public_Secure', secure: true, signal: 3, explanation: 'Official library networks with passwords are meant for visitors.' },
      { id: 'b2', name: 'Libry_Free_NoPass', secure: false, signal: 4, explanation: 'Misspelled open networks are often unsafe fakes.' },
      { id: 'b3', name: 'StudentHackSpot', secure: false, signal: 5, explanation: 'Random “hack” style open hotspots are not trustworthy.' },
    ],
  },
  {
    prompt: 'You need to join an online class from a mall food court. Pick the safest option.',
    networks: [
      { id: 'c1', name: 'Mall_Guest_WiFi', secure: true, signal: 2, explanation: 'Weaker signal on an official secured guest network is still safer than open WiFi.' },
      { id: 'c2', name: 'FREE_MALL_WIFI', secure: false, signal: 5, explanation: 'Wide-open free WiFi can expose class logins.' },
      { id: 'c3', name: 'MallWifi_Officialll', secure: false, signal: 4, explanation: 'Extra letters in “official” names often mark fake hotspots.' },
    ],
  },
  {
    prompt: 'At a hotel, you must upload homework. Which network is the safest choice?',
    networks: [
      { id: 'd1', name: 'HotelLobby_Open', secure: false, signal: 4, explanation: 'Open lobby WiFi is risky for school account uploads.' },
      { id: 'd2', name: 'HotelName-Guest', secure: true, signal: 3, explanation: 'Ask staff for the real guest network — secured hotel WiFi is safer.' },
      { id: 'd3', name: 'FreeHotel_Fast', secure: false, signal: 5, explanation: '“Fast free” open networks are a common snooping trick.' },
    ],
  },
];

export function PrivacyLevel1({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Breach Response',
    mechanic: 'Breach Response Timeline',
    hint: PRIVACY_META[0].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });
  const question = LEVEL1_QUESTIONS[step - 1];

  return runner.wrap(
    <SequencePuzzleGame
      key={step}
      title={question.title}
      steps={question.steps}
      lockFirstStep
      wrongHint="Almost! Keep ‘tell an adult’ first, then change the password, then check for weird logins, and never share the old password."
      onAllComplete={() => {
        if (step >= 5) runner.finish();
        else setStep((s) => s + 1);
      }}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function PrivacyLevel2({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'App Permissions',
    mechanic: 'Permission Control',
    hint: PRIVACY_META[1].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete: async (s) => {
      await unlockAchievement('sorter');
      onComplete(s);
    },
  });
  const question = LEVEL2_QUESTIONS[step - 1];

  return runner.wrap(
    <PermissionToggleGame
      key={step}
      appName={question.appName}
      permissions={question.permissions}
      onAllComplete={() => {
        if (step >= 5) runner.finish();
        else setStep((s) => s + 1);
      }}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function PrivacyLevel3({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Fake Profile Spotter',
    mechanic: 'Profile Detective',
    hint: PRIVACY_META[2].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });

  return runner.wrap(
    <WebsiteCompareGame
      rounds={LEVEL3_ROUNDS}
      onRoundComplete={() => setStep((s) => Math.min(5, s + 1))}
      onAllComplete={runner.finish}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function PrivacyLevel4({ onBack, onComplete }: LevelProps) {
  const runner = useLevelRunner({ title: 'Password Guardian', mechanic: 'Password Construction', hint: PRIVACY_META[3].hint, totalSteps: 1, currentStep: 1, onBack, onComplete: async (s) => { const a = getAchievementForMechanic('builder'); if (a) await unlockAchievement(a); onComplete(s); } });
  return runner.wrap(
    <PasswordBuilderGame rounds={2} onRoundComplete={() => {}} onAllComplete={runner.finish} onCorrect={(m) => runner.showCorrect(m, 20)} onWrong={(m, id) => runner.showWrong(m, id)} />,
  );
}

export function PrivacyLevel5({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'Safe Sharing',
    mechanic: 'Photo Redaction',
    hint: PRIVACY_META[4].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });
  const question = LEVEL5_QUESTIONS[step - 1];

  return runner.wrap(
    <RedactionGame
      key={step}
      imageTitle={question.imageTitle}
      zones={question.zones}
      onAllComplete={() => {
        if (step >= 5) runner.finish();
        else setStep((s) => s + 1);
      }}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export function PrivacyLevel6({ onBack, onComplete }: LevelProps) {
  const [step, setStep] = useState(1);
  const runner = useLevelRunner({
    title: 'WiFi Safety',
    mechanic: 'Network Picker',
    hint: PRIVACY_META[5].hint,
    totalSteps: 5,
    currentStep: step,
    onBack,
    onComplete,
  });
  const question = LEVEL6_QUESTIONS[step - 1];

  return runner.wrap(
    <NetworkPickerGame
      key={step}
      prompt={question.prompt}
      networks={question.networks}
      onAllComplete={() => {
        if (step >= 5) runner.finish();
        else setStep((s) => s + 1);
      }}
      onCorrect={(m) => runner.showCorrect(m, 25)}
      onWrong={(m, id) => runner.showWrong(m, id)}
    />,
  );
}

export const PRIVACY_LEVELS: Record<GameLevel, ComponentType<LevelProps>> = {
  1: PrivacyLevel1,
  2: PrivacyLevel2,
  3: PrivacyLevel3,
  4: PrivacyLevel4,
  5: PrivacyLevel5,
  6: PrivacyLevel6,
};
