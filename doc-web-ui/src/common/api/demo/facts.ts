export type Fact = { fileName: string; page: number; section: string; topic: RegExp; content: string; answer: string }

const RUN = { page: 1, section: 'Run it locally', topic: /\brun\b|local|set ?up|start/i }
const DEPLOY = { page: 2, section: 'Deploy', topic: /deploy|release|production/i }
const ACCESS = { page: 3, section: 'Access', topic: /access|permission/i }

/** What the demo can answer. The content is really on that page of the sample PDF. */
export const facts: Fact[] = [
  {
    ...RUN,
    fileName: 'webshop-developer-guide.pdf',
    content:
      'Install Node 22 and Docker. Start the database with docker compose up. Then run npm install and npm run dev. The shop opens on http://localhost:3000.',
    answer:
      'Start the database with docker compose up, then run npm install and npm run dev. The shop opens on http://localhost:3000. You need Node 22 and Docker.',
  },
  {
    ...DEPLOY,
    fileName: 'webshop-developer-guide.pdf',
    content:
      'A merge to main deploys to staging. To deploy to production, create a release tag and ask a second developer to approve it.',
    answer:
      'Merge to main to deploy to staging. For production, create a release tag and ask a second developer to approve it.',
  },
  {
    ...ACCESS,
    fileName: 'webshop-developer-guide.pdf',
    content:
      'Ask the team lead to add you to the GitHub group webshop-developers. The group also opens the staging logs.',
    answer: 'Ask the team lead to add you to the GitHub group webshop-developers. It also opens the staging logs.',
  },
  {
    ...RUN,
    fileName: 'payments-api-developer-guide.pdf',
    content:
      'Install Java 21 and Docker. Run docker compose up, then ./mvnw spring-boot:run. The API listens on port 8081. Use only the test keys of the payment provider.',
    answer:
      'Run docker compose up, then ./mvnw spring-boot:run. The API listens on port 8081. You need Java 21 and Docker, and only the test keys of the payment provider.',
  },
  {
    ...DEPLOY,
    fileName: 'payments-api-developer-guide.pdf',
    content:
      'We deploy to production on Tuesday and Thursday. Open a change request one day before, and watch the dashboard for 30 minutes afterwards.',
    answer:
      'Production deployments are on Tuesday and Thursday. Open a change request one day before, and watch the dashboard for 30 minutes afterwards.',
  },
  {
    ...ACCESS,
    fileName: 'payments-api-developer-guide.pdf',
    content: 'Finish the security training first. Then ask IT for the role payments-developer.',
    answer: 'Finish the security training first, then ask IT for the role payments-developer.',
  },
  {
    ...RUN,
    fileName: 'mobile-app-developer-guide.pdf',
    content:
      'Install Node 22 and Android Studio. Run npm install and npm start, then open the app in the emulator. It uses the staging API.',
    answer:
      'Run npm install and npm start, then open the app in the emulator. You need Node 22 and Android Studio. The app uses the staging API.',
  },
  {
    ...DEPLOY,
    fileName: 'mobile-app-developer-guide.pdf',
    content:
      'A release goes out every second Monday. The release manager creates the build and sends it to the testers two days before.',
    answer:
      'A release goes out every second Monday. The release manager creates the build and sends it to the testers two days before.',
  },
  {
    ...ACCESS,
    fileName: 'mobile-app-developer-guide.pdf',
    content:
      'Ask the mobile team for an invitation to the test group. Only the release manager can open the app stores.',
    answer:
      'Ask the mobile team for an invitation to the test group. Only the release manager can open the app stores.',
  },
  {
    fileName: 'work-from-home-policy.pdf',
    page: 1,
    section: 'Work From Home Policy',
    topic: /home|remote|\bdays\b/i,
    content:
      'Remote work is limited to two days per week. Employees agree on the days with their manager in advance. During probation, remote work is not available.',
    answer: 'You can work from home up to two days per week. Agree on the days with your manager in advance.',
  },
  {
    fileName: 'work-from-home-policy.pdf',
    page: 2,
    section: 'Equipment',
    topic: /equipment|laptop|headset/i,
    content: 'The company provides a laptop and a headset. Lost equipment must be reported to IT within 24 hours.',
    answer: 'The company provides a laptop and a headset. If you lose one, report it to IT within 24 hours.',
  },
  {
    fileName: 'information-security-guidelines.pdf',
    page: 1,
    section: 'Passwords',
    topic: /password/i,
    content: 'Passwords have at least 14 characters. Use the company password manager. Never share a password.',
    answer: 'A password needs at least 14 characters. Keep it in the company password manager, and never share it.',
  },
  {
    fileName: 'information-security-guidelines.pdf',
    page: 2,
    section: 'Reporting incidents',
    topic: /suspicious|e-?mail|incident/i,
    content:
      'Report a lost device or a suspicious email to IT within one hour. Do not delete the email, because IT needs it for the investigation.',
    answer: 'Report it to IT within one hour, and do not delete the email. IT needs it for the investigation.',
  },
]
