import { describe, expect, it } from 'vitest';

import { withoutEmoji } from './og-cards';

describe('withoutEmoji', () => {
  it('drops emoji and the space they leave, and keeps other text', () => {
    expect(withoutEmoji('🏠 Craftwork - Paint your home')).toBe(
      'Craftwork - Paint your home'
    );
    expect(withoutEmoji('Ship ❤️ it 👨‍💻 #1, 70% faster')).toBe(
      'Ship it #1, 70% faster'
    );
  });
});
