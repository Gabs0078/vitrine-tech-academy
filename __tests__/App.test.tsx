import {formatPrice} from '../src/utils/formatPrice';

test('formata preços em reais', () => {
  expect(formatPrice(199.9)).toBe('R$ 199,90');
});
