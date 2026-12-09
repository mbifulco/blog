import { Button, Column, Link, Row, Text } from 'react-email';

import { button, EmailLayout, paragraph } from './EmailLayout';

type WelcomeEmailProps = {
  firstName?: string;
};

export const WelcomeEmail = ({ firstName }: WelcomeEmailProps) => {
  return (
    <EmailLayout
      preview="One small idea every Tuesday for people who build products."
      firstName={firstName}
    >
      <Row>
        <Column>
          <Text style={paragraph}>
            Thanks for trusting me with a spot in your inbox. I&apos;m glad
            you&apos;re here.
          </Text>
          <Text style={paragraph}>Here&apos;s what you can expect:</Text>

          <ol style={{ paddingLeft: 20 }}>
            <li style={paragraph}>
              <b>One tiny idea:</b> Every Tuesday, I&apos;ll send you one small,
              actionable idea to help you design and build better products.
            </li>
            <li style={paragraph}>
              <b>Straight talk:</b> I keep things honest and practical, based on
              my experience as a founder of a Y Combinator startup and working
              at companies like Google, Stripe, and Microsoft.
            </li>
          </ol>

          <Text style={paragraph}>
            <b>One favor</b> <br />
            Hit reply and tell me what you&apos;re building. I read every reply,
            and it helps future issues land in your inbox instead of your spam
            folder.
          </Text>

          <Text style={paragraph}>
            <b>Tools I love</b> <br />
            Everything I use to build products and write this newsletter is on
            one page:{' '}
            <Link
              href="https://mikebifulco.com/tools?utm_medium=email&utm_source=newsletter&utm_campaign=welcome_email&utm_content=tools_i_love"
              className="text-pink-600"
            >
              the tools I love
            </Link>
            , starting with Descript, which lets me edit audio and video like a
            text document.
          </Text>

          <Text style={paragraph}>
            <b>New here?</b> <br />
            Start with{' '}
            <Link
              href="https://mikebifulco.com/series/the-operator-problem?utm_medium=email&utm_source=newsletter&utm_campaign=welcome_email&utm_content=operator_problem"
              className="text-pink-600"
            >
              The Operator Problem
            </Link>
            , a four-part series on what startups face after the MVP.
          </Text>

          <Text style={paragraph}>
            Every issue has an unsubscribe link at the bottom, no hard feelings.
            I can&apos;t wait to see what you build.
          </Text>

          <Text style={paragraph}>
            Cheers,
            <br />
            Mike
          </Text>
        </Column>
      </Row>
      <Row>
        <Column className="pb-8" align="center">
          <Button
            style={button}
            className="mx-auto w-fit"
            href="https://mikebifulco.com/tools?utm_medium=email&utm_source=newsletter&utm_campaign=welcome_email&utm_content=tools_button"
          >
            See the tools I love
          </Button>
        </Column>
      </Row>
    </EmailLayout>
  );
};

export default WelcomeEmail;
