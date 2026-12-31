// The ways out of the page: the App Store, which counts installs per campaign name (ct), and a file on the phone.
export const APP = (ct: string) => `https://apps.apple.com/app/apple-store/id6853074941?pt=128734729&ct=${ct}&mt=8`;

export function save(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}
