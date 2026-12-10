import { Column, Img, Link, Markdown, Row, Text } from 'react-email';

import { splitSponsorBands } from '../sponsorBand';
import { EmailLayout, gutter } from './EmailLayout';

type NewsletterEmailProps = {
  title: string;
  content: string;
  excerpt: string;
  coverImage?: string;
};

/**
 * Newsletter email template for broadcasting newsletters via Resend.
 *
 * Takes markdown content and renders it using the EmailLayout component.
 * No greeting is shown (firstName={false}) as newsletters are sent to the full list.
 *
 * The content can include inline HTML for custom components like SponsoredSection.
 */
export const NewsletterEmail = ({
  title = 'Sample newsletter title',
  content = 'lorem ipsum dolor sit amet this is just sample content for email preview',
  excerpt = 'Preview text for email clients',
  coverImage = 'https://picsum.photos/1200/630',
}: NewsletterEmailProps) => {
  return (
    <EmailLayout
      preview={excerpt}
      firstName={false}
      includeUnsubscribeLink={true}
      fullBleed
    >
      {coverImage && (
        <Row>
          <Column style={textColumn}>
            <Img
              src={coverImage}
              alt={title}
              className="mt-2 w-full rounded"
              style={{
                maxWidth: '100%',
                height: 'auto',
              }}
            />
          </Column>
        </Row>
      )}
      {splitSponsorBands(content).map((segment, index) =>
        segment.type === 'sponsorBand' ? (
          // Outside the text column, so the band's background spans the email
          <Row key={index}>
            <Column dangerouslySetInnerHTML={{ __html: segment.content }} />
          </Row>
        ) : (
          <Row key={index}>
            <Column style={textColumn}>
              <Markdown
                markdownContainerStyles={{
                  fontSize: 20,
                  lineHeight: 1.6,
                  // Lets long URLs wrap instead of widening the email on phones
                  wordBreak: 'break-word',
                  overflowWrap: 'anywhere',
                }}
                markdownCustomStyles={{
                  p: { fontSize: '20px', lineHeight: '1.6', color: '#222' },
                  // No bottom margin on the list itself: a nested list would add it as a
                  // gap inside its parent. The margins of the last item and of whatever
                  // follows the list space it instead.
                  ol: { margin: 0, paddingLeft: '1.25em' },
                  ul: { margin: 0, paddingLeft: '1.25em' },
                  li: { marginBottom: '8px' },
                  // A <pre> doesn't wrap by default, so one long line widens the whole
                  // email and phone clients shrink every line of text to fit it
                  codeBlock: {
                    display: 'block',
                    margin: '0 0 20px 0',
                    padding: '12px',
                    background: '#f8f8f8',
                    color: '#212529',
                    fontFamily:
                      'SFMono-Regular,Menlo,Monaco,Consolas,monospace',
                    fontSize: '15px',
                    lineHeight: '1.5',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    overflowWrap: 'anywhere',
                  },
                  // Inline, because some clients strip the <style> block's img rule
                  image: { maxWidth: '100%', height: 'auto' },
                  blockQuote: {
                    margin: '40px 0',
                    padding: 0,
                    background: 'none',
                    borderLeft: 'none',
                  },
                }}
              >
                {segment.content}
              </Markdown>
            </Column>
          </Row>
        )
      )}
      <Row>
        <Column style={textColumn}>
          <Text className="text-xl">Give &apos;em hell out there. ✌️</Text>
          <Text className="text-xl">- Mike</Text>
        </Column>
      </Row>
      <Row>
        <Column style={textColumn}>
          <Text className="italic text-gray-500">
            Thanks for reading 💌 Tiny Improvements. Got a thought, a question,
            or a story of your own? Hit reply. It comes straight to me.
          </Text>
          <Text className="italic text-gray-500">
            If this was useful, forward it to a friend, or send them to{' '}
            <Link
              href="https://mikebifulco.com/subscribe"
              className="text-pink-600"
            >
              mikebifulco.com/subscribe
            </Link>
            . It helps me out a great deal!
          </Text>
          <Text className="italic text-gray-500">
            Curious what I use to build things? See the{' '}
            <Link
              href="https://mikebifulco.com/tools?utm_medium=email&utm_source=newsletter&utm_campaign=newsletter_footer&utm_content=tools_i_love"
              className="text-pink-600"
            >
              tools I love
            </Link>
            .
          </Text>
        </Column>
      </Row>
    </EmailLayout>
  );
};

const textColumn = { padding: `0 ${gutter}px` };

export default NewsletterEmail;
