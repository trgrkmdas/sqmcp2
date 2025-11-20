import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SequentialThinkingServer } from '../lib.js';
// Mock chalk to avoid ESM issues
vi.mock('chalk', () => {
    const chalkMock = {
        yellow: (str) => str,
        green: (str) => str,
        blue: (str) => str,
    };
    return {
        default: chalkMock,
    };
});
describe('SequentialThinkingServer', () => {
    let server;
    beforeEach(() => {
        // Disable thought logging for tests
        process.env.DISABLE_THOUGHT_LOGGING = 'true';
        server = new SequentialThinkingServer();
    });
    describe('processThought - validation', () => {
        it('should reject input with missing thought', () => {
            const input = {
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid dusunce');
        });
        it('should reject input with non-string thought', () => {
            const input = {
                dusunce: 123,
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid dusunce');
        });
        it('should reject input with missing thoughtNumber', () => {
            const input = {
                dusunce: 'Test thought',
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid dusunceNumarasi');
        });
        it('should reject input with non-number thoughtNumber', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: '1',
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid dusunceNumarasi');
        });
        it('should reject input with missing totalThoughts', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid toplamDusunceler');
        });
        it('should reject input with non-number totalThoughts', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: '3',
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid toplamDusunceler');
        });
        it('should reject input with missing nextThoughtNeeded', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 3
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid sonrakiDusunceGerekli');
        });
        it('should reject input with non-boolean nextThoughtNeeded', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: 'true'
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid sonrakiDusunceGerekli');
        });
    });
    describe('processThought - valid inputs', () => {
        it('should accept valid basic thought', () => {
            const input = {
                dusunce: 'This is my first thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            expect(result.isError).toBeUndefined();
            const data = JSON.parse(result.content[0].text);
            expect(data.dusunceNumarasi).toBe(1);
            expect(data.toplamDusunceler).toBe(3);
            expect(data.sonrakiDusunceGerekli).toBe(true);
            expect(data.dusunceGecmisiUzunlugu).toBe(1);
        });
        it('should accept thought with optional fields', () => {
            const input = {
                dusunce: 'Revising my earlier idea',
                dusunceNumarasi: 2,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true,
                revizyonMu: true,
                revizeEttigiDusunce: 1,
                dahaFazlaDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(result.isError).toBeUndefined();
            const data = JSON.parse(result.content[0].text);
            expect(data.dusunceNumarasi).toBe(2);
            expect(data.dusunceGecmisiUzunlugu).toBe(1);
        });
        it('should track multiple thoughts in history', () => {
            const input1 = {
                dusunce: 'First thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const input2 = {
                dusunce: 'Second thought',
                dusunceNumarasi: 2,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const input3 = {
                dusunce: 'Final thought',
                dusunceNumarasi: 3,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: false
            };
            server.processThought(input1);
            server.processThought(input2);
            const result = server.processThought(input3);
            const data = JSON.parse(result.content[0].text);
            expect(data.dusunceGecmisiUzunlugu).toBe(3);
            expect(data.sonrakiDusunceGerekli).toBe(false);
        });
        it('should auto-adjust totalThoughts if thoughtNumber exceeds it', () => {
            const input = {
                dusunce: 'Thought 5',
                dusunceNumarasi: 5,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = server.processThought(input);
            const data = JSON.parse(result.content[0].text);
            expect(data.toplamDusunceler).toBe(5);
        });
    });
    describe('processThought - branching', () => {
        it('should track branches correctly', () => {
            const input1 = {
                dusunce: 'Main thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const input2 = {
                dusunce: 'Branch A thought',
                dusunceNumarasi: 2,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true,
                dallandigiDusunce: 1,
                dalKimligi: 'branch-a'
            };
            const input3 = {
                dusunce: 'Branch B thought',
                dusunceNumarasi: 2,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: false,
                dallandigiDusunce: 1,
                dalKimligi: 'branch-b'
            };
            server.processThought(input1);
            server.processThought(input2);
            const result = server.processThought(input3);
            const data = JSON.parse(result.content[0].text);
            expect(data.dallar).toContain('branch-a');
            expect(data.dallar).toContain('branch-b');
            expect(data.dallar.length).toBe(2);
            expect(data.dusunceGecmisiUzunlugu).toBe(3);
        });
        it('should allow multiple thoughts in same branch', () => {
            const input1 = {
                dusunce: 'Branch thought 1',
                dusunceNumarasi: 1,
                toplamDusunceler: 2,
                sonrakiDusunceGerekli: true,
                dallandigiDusunce: 1,
                dalKimligi: 'branch-a'
            };
            const input2 = {
                dusunce: 'Branch thought 2',
                dusunceNumarasi: 2,
                toplamDusunceler: 2,
                sonrakiDusunceGerekli: false,
                dallandigiDusunce: 1,
                dalKimligi: 'branch-a'
            };
            server.processThought(input1);
            const result = server.processThought(input2);
            const data = JSON.parse(result.content[0].text);
            expect(data.dallar).toContain('branch-a');
            expect(data.dallar.length).toBe(1);
        });
    });
    describe('processThought - edge cases', () => {
        it('should reject empty thought string', () => {
            const input = {
                dusunce: '',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid dusunce');
        });
        it('should handle very long thought strings', () => {
            const input = {
                dusunce: 'a'.repeat(10000),
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(result.isError).toBeUndefined();
        });
        it('should handle thoughtNumber = 1, totalThoughts = 1', () => {
            const input = {
                dusunce: 'Only thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(result.isError).toBeUndefined();
            const data = JSON.parse(result.content[0].text);
            expect(data.dusunceNumarasi).toBe(1);
            expect(data.toplamDusunceler).toBe(1);
        });
        it('should handle nextThoughtNeeded = false', () => {
            const input = {
                dusunce: 'Final thought',
                dusunceNumarasi: 3,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            const data = JSON.parse(result.content[0].text);
            expect(data.sonrakiDusunceGerekli).toBe(false);
        });
    });
    describe('processThought - response format', () => {
        it('should return correct response structure on success', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(result).toHaveProperty('content');
            expect(Array.isArray(result.content)).toBe(true);
            expect(result.content.length).toBe(1);
            expect(result.content[0]).toHaveProperty('type', 'text');
            expect(result.content[0]).toHaveProperty('text');
        });
        it('should return correct error structure on failure', () => {
            const input = {
                dusunce: 'Test',
                dusunceNumarasi: 1,
                toplamDusunceler: 1
                // missing sonrakiDusunceGerekli
            };
            const result = server.processThought(input);
            expect(result).toHaveProperty('isError', true);
            expect(result).toHaveProperty('content');
            expect(Array.isArray(result.content)).toBe(true);
            const errorData = JSON.parse(result.content[0].text);
            expect(errorData).toHaveProperty('error');
            expect(errorData).toHaveProperty('status', 'failed');
        });
        it('should return valid JSON in response', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(() => JSON.parse(result.content[0].text)).not.toThrow();
        });
    });
    describe('processThought - with logging enabled', () => {
        let serverWithLogging;
        beforeEach(() => {
            // Enable thought logging for these tests
            delete process.env.DISABLE_THOUGHT_LOGGING;
            serverWithLogging = new SequentialThinkingServer();
        });
        afterEach(() => {
            // Reset to disabled for other tests
            process.env.DISABLE_THOUGHT_LOGGING = 'true';
        });
        it('should format and log regular thoughts', () => {
            const input = {
                dusunce: 'Test thought with logging',
                dusunceNumarasi: 1,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true
            };
            const result = serverWithLogging.processThought(input);
            expect(result.isError).toBeUndefined();
        });
        it('should format and log revision thoughts', () => {
            const input = {
                dusunce: 'Revised thought',
                dusunceNumarasi: 2,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: true,
                revizyonMu: true,
                revizeEttigiDusunce: 1
            };
            const result = serverWithLogging.processThought(input);
            expect(result.isError).toBeUndefined();
        });
        it('should format and log branch thoughts', () => {
            const input = {
                dusunce: 'Branch thought',
                dusunceNumarasi: 2,
                toplamDusunceler: 3,
                sonrakiDusunceGerekli: false,
                dallandigiDusunce: 1,
                dalKimligi: 'branch-a'
            };
            const result = serverWithLogging.processThought(input);
            expect(result.isError).toBeUndefined();
        });
    });
    describe('processThought - timestamp', () => {
        it('should automatically add timestamp when not provided', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            expect(result.isError).toBeUndefined();
            const data = JSON.parse(result.content[0].text);
            expect(data.zamanDamgasi).toBeDefined();
            expect(typeof data.zamanDamgasi).toBe('string');
            expect(() => new Date(data.zamanDamgasi)).not.toThrow();
            // Verify it's a valid ISO 8601 format
            expect(data.zamanDamgasi).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
        });
        it('should accept manual timestamp when provided', () => {
            const manualTimestamp = '2024-01-15T10:30:00.000Z';
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false,
                zamanDamgasi: manualTimestamp
            };
            const result = server.processThought(input);
            expect(result.isError).toBeUndefined();
            const data = JSON.parse(result.content[0].text);
            expect(data.zamanDamgasi).toBe(manualTimestamp);
        });
        it('should include timestamp in response', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false
            };
            const result = server.processThought(input);
            const data = JSON.parse(result.content[0].text);
            expect(data).toHaveProperty('zamanDamgasi');
            expect(data.zamanDamgasi).toBeDefined();
        });
        it('should reject invalid timestamp format', () => {
            const input = {
                dusunce: 'Test thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 1,
                sonrakiDusunceGerekli: false,
                zamanDamgasi: 12345 // Invalid: should be string
            };
            const result = server.processThought(input);
            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Invalid zamanDamgasi');
        });
        it('should preserve timestamp in thought history', () => {
            const input1 = {
                dusunce: 'First thought',
                dusunceNumarasi: 1,
                toplamDusunceler: 2,
                sonrakiDusunceGerekli: true
            };
            const input2 = {
                dusunce: 'Second thought',
                dusunceNumarasi: 2,
                toplamDusunceler: 2,
                sonrakiDusunceGerekli: false
            };
            const result1 = server.processThought(input1);
            const result2 = server.processThought(input2);
            const data1 = JSON.parse(result1.content[0].text);
            const data2 = JSON.parse(result2.content[0].text);
            expect(data1.zamanDamgasi).toBeDefined();
            expect(data2.zamanDamgasi).toBeDefined();
            // Second timestamp should be later than first
            expect(new Date(data2.zamanDamgasi).getTime()).toBeGreaterThanOrEqual(new Date(data1.zamanDamgasi).getTime());
        });
    });
});
