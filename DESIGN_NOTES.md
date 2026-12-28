# Signal Studio: portfolio redesign preview

## Content strategy
- Lead with the owner’s name, BS Software Engineering identity, and a concise introduction about learning and hands-on practice.
- Focus on demonstrable tools and subjects, without fake proficiency percentages, job titles, awards, years of experience or completed product claims.
- Keep Education, relevant courses/certifications, CV, GitHub, LinkedIn and email. Verify the existing certificate names and update the original CV before publishing. It is unchanged in this preview.
- Keep incomplete projects saved in the editor, but hide the Projects section and navigation from the public interface until finished work is ready. They remain in JSON and public repository history if this source is eventually published, so do not treat hidden sections as private storage.
- Removed phone and repeated location from the new public contact section. A professional email and LinkedIn are enough. The original public CV may still contain contact information.
- Reintroduce project case studies only after documenting the problem, your role, stack, what works, screenshots and ideally a working demo. Do not call coursework a production deployment.

## Original visual identity
Deep navy and ice-blue accents, light-mode companion, a distinctive developer profile card with the unaltered original portrait, one-time animated lines/intro, scroll reveals, scroll progress, and responsive navigation. Reduced-motion preferences are respected.

## Portfolio assistant
The default guide uses only the visible portfolio sections to answer common questions (no server, no API secret, no invented private information). In compatible browsers, an optional on-device language model can rephrase the selected public answer. The user must explicitly enable it; it can require a large browser-model download. Availability failures fall back to the local guide. Questions are not sent to a server, and hidden portfolio drafts are never provided to the model.

A hosted generative AI chatbot that works for all visitors would require a separate secure backend with server-side credentials, cost controls and abuse protection. Never put an API key into GitHub Pages, client-side Vite configuration, the repository or a chat message.

Browser-native Prompt API documentation: https://developer.chrome.com/docs/ai/prompt-api
