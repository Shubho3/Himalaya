import { ButtonLink, Container, Section } from "@/components/ui";

export default function NotFound() {
  return (
    <Section>
      <Container narrow>
        <p className="eyebrow">404</p>
        <h1 className="display-title" style={{ marginTop: "var(--space-3)" }}>
          Page not found.
        </h1>
        <p
          className="lead"
          style={{ marginTop: "var(--space-4)", marginBottom: "var(--space-6)" }}
        >
          The page you are looking for does not exist or may have moved.
        </p>
        <ButtonLink id="not-found-home" href="/">
          Return Home
        </ButtonLink>
      </Container>
    </Section>
  );
}
