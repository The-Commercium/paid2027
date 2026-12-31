// https://paid2027.com/for as a QR code of 25 by 25, made once. Each word is one row in base 36.
export const QR = 'jtxfj a6erl ek8d9 ek6l9 ekorh a7o01 jvfy7 1s74 etuv0 je90i birez 95uwx 2r9pz dihwq b5gl7 etjox ece0k 1rfc juyjb a7v2x elcdw eksm7 el5ot a5uyh jvr7j'
  .split(' ').map((row) => parseInt(row, 36).toString(2).padStart(25, '0'));
