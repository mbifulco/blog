import * as React from 'react';
import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from 'react-email';

type EmailLayoutProps = {
  preview: string;
  children: React.ReactNode;
  /** Optional first name for greeting. Set to `false` to disable greeting entirely. */
  firstName?: string | false;
  includeUnsubscribeLink?: boolean;
  /**
   * Drops the side padding around the content so children can run edge to
   * edge. Children then pad their own text with `gutter`.
   */
  fullBleed?: boolean;
};

export const EmailLayout = ({
  preview,
  children,
  firstName,
  includeUnsubscribeLink = false,
  fullBleed = false,
}: EmailLayoutProps) => {
  const showGreeting = firstName !== false;
  const greeting = `Hey ${typeof firstName === 'string' ? firstName : 'there'}`;

  return (
    <Html lang="en">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`
          body {
            margin: 0 !important;
            padding: 0 !important;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
          }
          h1, h2, h3, h4, h5, h6 {
            font-weight: bold !important;
            color: #D83D84 !important;
            margin-top: 24px;
            margin-bottom: 16px;
            line-height: 1.3;
            text-wrap: balance;
          }
          h1 { font-size: 32px !important; }
          h2 { font-size: 28px !important; }
          h3 { font-size: 24px !important; }
          h4 { font-size: 20px !important; }
          h5 { font-size: 18px !important; }
          h6 { font-size: 16px !important; }
          a {
            color: #D83D84;
          }
          img {
            max-width: 100% !important;
            height: auto !important;
          }
          img[data-emoji] {
            display: inline-block !important;
            vertical-align: middle !important;
            height: 1em !important;
            width: auto !important;
            margin: 0 !important;
          }
          /* Sponsor band from scripts/sync-newsletter-to-resend.ts: white type on deep blue */
          .sponsor-band h1, .sponsor-band h2, .sponsor-band h3 {
            color: #ffffff !important;
            margin-top: 0 !important;
          }

          @media only screen and (max-width: 600px) {
            body {
              font-size: 18px !important;
            }
            p {
              font-size: 18px !important;
            }
          }
        `}</style>
      </Head>
      <Preview>{preview}</Preview>

      <Tailwind>
        <Body
          style={{ fontSize: '20px', margin: 0, padding: 0 }}
          className="font-sans"
        >
          {/* No padding: on a phone the content column is the full screen width */}
          <Container>
            {/* Logo Section */}
            <Section style={logo} align="center">
              <Row>
                <Img
                  src="https://res.cloudinary.com/mikebifulco-com/image/upload/v1723993230/email/logo-underline.png"
                  alt="Tiny Improvements"
                  height={62}
                  width={125}
                  style={{ display: 'block', margin: '0 auto' }}
                />
              </Row>
            </Section>

            {/* Main Content */}
            <Section
              style={{ ...content, padding: fullBleed ? 0 : `0 ${gutter}px` }}
            >
              {showGreeting && <Text style={paragraph}>{greeting},</Text>}
              {children}
            </Section>

            {/* Footer Image */}
            <Section style={containerImageFooter} align="center">
              <Img
                className="mx-auto max-w-full"
                width={620}
                height={92}
                // The width attribute is for Outlook; elsewhere a percentage width
                // keeps it from forcing the layout wider than a phone screen
                style={{ width: '100%', maxWidth: '620px', height: 'auto' }}
                src="https://res.cloudinary.com/mikebifulco-com/image/upload/v1723993697/email/footerimg.png"
                alt=""
              />
            </Section>

            {/* Footer Text */}
            <Section
              style={{ padding: `0 ${gutter}px 16px` }}
              className="mt-2 text-gray-500"
            >
              <Text style={{ marginBottom: '10px' }} className="my-0 text-sm">
                © {new Date().getFullYear()} &bull; 💌 Tiny Improvements &bull;{' '}
                <Link href="https://mikebifulco.com" className="text-pink-600">
                  mikebifulco.com
                </Link>
              </Text>
              {includeUnsubscribeLink && (
                <Text className="my-0 text-sm text-gray-500">
                  Not getting what you need? No worries, you can{' '}
                  <Link
                    href="{{{RESEND_UNSUBSCRIBE_URL}}}"
                    className="text-pink-600"
                  >
                    unsubscribe
                  </Link>{' '}
                  anytime.
                </Text>
              )}
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

export default EmailLayout;

// Shared styles
/**
 * The only space between text and the edge of the screen. Mail apps add a
 * margin of their own, so this stays small to keep the reading column wide.
 */
export const gutter = 12;

const logo = {
  padding: '24px 0',
};

const content = {
  backgroundColor: '#fff',
};

const containerImageFooter = {
  padding: '5px 0 0 0',
};

// Export common paragraph style for use in email components
export const paragraph = {
  fontSize: 20,
  lineHeight: '1.6',
  color: '#222',
};

// Export common button style for use in email components
export const button = {
  backgroundColor: '#D83D84',
  borderRadius: 3,
  color: '#FFF',
  fontWeight: 'bold',
  border: '1px solid rgba(0,0,0,0.1)',
  cursor: 'pointer',
  padding: '12px 30px',
};

// Export common code styles for use in email components
export const codeInline = {
  fontSize: 16,
  backgroundColor: 'rgb(0,0,0, 0.05)',
  padding: '2px 6px',
  borderRadius: 3,
  fontFamily: 'monospace',
};

export const codeBlock = {
  fontSize: 14,
  fontFamily: 'monospace',
  overflowX: 'auto' as const,
  maxWidth: '100%',
};
