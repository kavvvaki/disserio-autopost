// Plus on this browser: the head script switches it on at once by the saved key, here the key's signature is checked.
import { access } from '../../mechanica/app/pro.js';
import { C } from './base.js';
export const plusOn = () => window.mcPaid === true;
access(C.plus).then((a) => { const v = !!a.ok, was = plusOn(); window.mcPaid = v; document.documentElement.classList.toggle('paid', v); if (v !== was) dispatchEvent(new Event('mc-paid')); }).catch(() => {});
