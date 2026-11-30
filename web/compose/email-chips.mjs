import { icon } from '../shared/icons.mjs';
import { element } from '../shared/ui.mjs';
import { isEmail } from './validation.mjs';

const SEPARATOR = /[\s,;]+/u;
const COMMIT_KEYS = new Set(['Enter', ',', ';', ' ', 'Tab']);

// Gmail-style address field: each typed address becomes a removable chip.
export class EmailChips {
    #input;
    #box;
    #list;
    #addresses = [];

    constructor(input) {
        this.#input = input;
        this.#box = input.closest('.chip-input');
        this.#list = this.#box.querySelector('.chip-list');
        this.#listen();
    }

    get value() {
        return [...this.#addresses, ...this.#pending()].join(', ');
    }

    set value(text) {
        this.#addresses = [];
        this.#input.value = '';
        this.#add(String(text ?? '').split(SEPARATOR));
    }

    #pending() {
        return this.#input.value.split(SEPARATOR).filter(Boolean);
    }

    #commit() {
        const typed = this.#pending();
        if (!typed.length) return false;
        this.#input.value = '';
        this.#add(typed);
        return true;
    }

    #add(addresses) {
        const known = new Set(this.#addresses.map(address => address.toLowerCase()));
        for (const address of addresses.map(part => part.trim()).filter(Boolean)) {
            if (known.has(address.toLowerCase())) continue;
            known.add(address.toLowerCase());
            this.#addresses.push(address);
        }
        this.#render();
    }

    #remove(index) {
        this.#addresses.splice(index, 1);
        this.#render();
        this.#changed();
        this.#input.focus();
    }

    #render() {
        this.#list.replaceChildren(...this.#addresses.map((address, index) => this.#chip(address, index)));
        this.#input.placeholder = this.#addresses.length ? '' : this.#input.dataset.placeholder ?? '';
    }

    #chip(address, index) {
        const chip = element('li', isEmail(address) ? 'chip' : 'chip invalid');
        chip.title = address;
        const remove = element('button', 'chip-remove');
        remove.type = 'button';
        remove.setAttribute('aria-label', `Remove ${address}`);
        remove.append(icon('x', 12));
        remove.addEventListener('click', () => this.#remove(index));
        chip.append(element('span', 'chip-label', address), remove);
        return chip;
    }

    #changed() {
        this.#input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    #listen() {
        this.#input.dataset.placeholder = this.#input.placeholder;
        this.#input.addEventListener('keydown', event => {
            if (COMMIT_KEYS.has(event.key) && this.#input.value.trim()) {
                if (event.key !== 'Tab') event.preventDefault();
                if (this.#commit()) this.#changed();
            } else if (event.key === 'Backspace' && !this.#input.value && this.#addresses.length) {
                event.preventDefault();
                this.#input.value = this.#addresses.pop();
                this.#render();
                this.#changed();
            } else if (event.key === 'Enter') {
                event.preventDefault();
            }
        });
        this.#input.addEventListener('paste', event => {
            const text = event.clipboardData?.getData('text') ?? '';
            if (!SEPARATOR.test(text.trim())) return;
            event.preventDefault();
            this.#input.value = '';
            this.#add(text.split(SEPARATOR));
            this.#changed();
        });
        this.#input.addEventListener('blur', () => {
            if (this.#commit()) this.#changed();
        });
        this.#box.addEventListener('mousedown', event => {
            if (event.target === this.#box || event.target === this.#list) {
                event.preventDefault();
                this.#input.focus();
            }
        });
    }
}
