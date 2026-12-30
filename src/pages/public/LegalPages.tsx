import { Seo } from '@/components/Seo'
import { APP_NAME, APP_SHORT_NAME, LEGAL_ENTITY, PASSING_SCORE, SUPPORT_EMAIL } from '@/utils/constants'
import type { ReactNode } from 'react'

// These pages describe what the site does today. They are not a substitute for policies written or checked by a lawyer.
const operator = LEGAL_ENTITY ? `, run by ${LEGAL_ENTITY}` : ''

export function TermsPage() {
  return (
    <LegalPage title="Terms of use" description={`Terms of use for ${APP_NAME} educational content.`}>
      <p>
        {APP_NAME} is an online education service about Indian commodity markets{operator}. By creating an account you confirm that you are 18 or older and that you understand the content is for learning only.
      </p>
      <Section title="Education, not advice">
        <li>Courses, quizzes and AI Engine answers are not investment advice, a personal recommendation or a trading signal.</li>
        <li>AI Engine answers are generated automatically and can be wrong. Check prices and contract details with the exchange or your broker.</li>
        <li>Trading MCX commodity derivatives involves significant risk and may not be suitable for all investors.</li>
      </Section>
      <Section title="Courses and certificates">
        <li>Courses are free. A trading account is not needed to study.</li>
        <li>A certificate records that you finished a course and scored {PASSING_SCORE}% or more on its quiz. It is not a professional licence.</li>
      </Section>
      <Section title="Your account">
        <li>Your account, progress, notes and quiz results are stored on the Academy's servers so you can continue on another device.</li>
        <li>Keep your password private, and use your own name and contact details.</li>
      </Section>
      <Contact purpose="Questions about these terms" />
    </LegalPage>
  )
}

export function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" description={`How ${APP_NAME} handles account information.`}>
      <p>This page explains what {APP_NAME} collects and what it is used for.</p>
      <Section title="What we collect">
        <li>When you register: your name, email address, mobile number, country and password.</li>
        <li>As you study: enrolments, saved courses, completed lessons, your notes, quiz results and certificates.</li>
        <li>If you add it: your {APP_SHORT_NAME} ID.</li>
        <li>When you use the AI Engine: how many questions you have used. For visitors without an account, this count may be linked to a scrambled form of the network address.</li>
      </Section>
      <Section title="How we use it">
        <li>To run your account, save your progress and issue certificates.</li>
        <li>To limit free AI Engine questions.</li>
        <li>We do not sell educational records.</li>
      </Section>
      <Section title="AI Engine questions">
        <li>Your question, recent messages in the conversation and any chart image you attach may be sent to an AI service provider to prepare the answer. Do not include personal or account details.</li>
        <li>Your list of past conversations is kept in your own browser. Clearing your browser data removes it.</li>
      </Section>
      <Section title="Your choices">
        <li>You can view and update your details on your profile page.</li>
        <li>You can ask us to delete your account and the data stored with it.</li>
      </Section>
      <Contact purpose="Data and deletion requests" />
    </LegalPage>
  )
}

function LegalPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 text-sm leading-relaxed text-muted sm:px-6">
      <Seo title={title} description={description} />
      <h1 className="mb-4 text-3xl font-extrabold text-ink sm:text-4xl">{title}</h1>
      {children}
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <ul className="mt-2 list-disc space-y-2 pl-5">{children}</ul>
    </section>
  )
}

function Contact({ purpose }: { purpose: string }) {
  if (!SUPPORT_EMAIL) return null
  return (
    <p className="mt-8">
      {purpose}:{' '}
      <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-accent">
        {SUPPORT_EMAIL}
      </a>
    </p>
  )
}
