// 배포 경로(루트 또는 /repo-name/)에 맞춰 public 자산 경로를 만든다.
export const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
