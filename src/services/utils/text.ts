export const toTitleCase = (input: string) => input.charAt(0).toUpperCase() + input.slice(1);

export const usPhonePlaceholder = '(212) 555-1234';

export const usPhoneRegex = /^(\+1\s?)?(\([2-9]\d{2}\)|[2-9]\d{2})[\s.-]?[2-9]\d{2}[\s.-]?\d{4}$/;

export const formatUSPhoneNumber = (input: string) => {
    const digits = input.replace(/\D/g, '');
    if (!digits) {
        return '';
    }

    const normalized = digits.length > 10 && digits.startsWith('1') ? digits.slice(1, 11) : digits.slice(0, 10);

    if (normalized.length < 4) {
        return `(${normalized}`;
    }

    if (normalized.length < 7) {
        return `(${normalized.slice(0, 3)}) ${normalized.slice(3)}`;
    }

    return `(${normalized.slice(0, 3)}) ${normalized.slice(3, 6)}-${normalized.slice(6, 10)}`;
};
