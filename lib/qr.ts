// QR codes of 25 by 25, made once. Each word is one row in base 36.
const rows = (s: string) => s.split(' ').map((row) => parseInt(row, 36).toString(2).padStart(25, '0'));
// https://paid2027.com/for
export const QR = rows('jtxfj a6erl ek8d9 ek6l9 ekorh a7o01 jvfy7 1s74 etuv0 je90i birez 95uwx 2r9pz dihwq b5gl7 etjox ece0k 1rfc juyjb a7v2x elcdw eksm7 el5ot a5uyh jvr7j');
// https://paid2027.com/get, which leads to the App Store
export const GET = rows('jvbzz a7ww1 ejbdp ekvvh eivkt a6gqp jvfy7 1lhc eab0r ef8rm ia00g dg97w 9k7hz 3twxd 6iceu anlkh 3migv 2979 jw0gn a728i ej3eh ekee7 ek4ba a62z8 jw3un');
