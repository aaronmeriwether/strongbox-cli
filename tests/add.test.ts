/**
 * `add --password-stdin` newline handling. Strongbox stores the password
 * field byte for byte (PROTOCOL.md §5.5), so `--raw` must not touch stdin.
 */

import { expect, test } from 'bun:test';
import { passwordFromStdin } from '../src/commands/add.ts';

test('default drops exactly one trailing newline', () => {
  expect(passwordFromStdin('secret\n', false)).toBe('secret');
  expect(passwordFromStdin('secret\r\n', false)).toBe('secret');
  expect(passwordFromStdin('secret\n\n', false)).toBe('secret\n');
  expect(passwordFromStdin('secret', false)).toBe('secret');
});

test('raw keeps stdin exactly, multi-line and trailing newline included', () => {
  const pem = '-----BEGIN CERTIFICATE-----\nMIIB\nAAAA\n-----END CERTIFICATE-----\n';
  expect(passwordFromStdin(pem, true)).toBe(pem);
  expect(passwordFromStdin('a\r\nb\r\n', true)).toBe('a\r\nb\r\n');
  expect(passwordFromStdin('', true)).toBe('');
});
