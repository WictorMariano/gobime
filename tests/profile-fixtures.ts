// Real 2 × 2 raster images, generated locally. No network or decoder dependency in tests.
export const profileImages = {
  'image/png':
    'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAACXBIWXMAAAPoAAAD6AG1e1JrAAAAEUlEQVR4nGPQqAr4D8IMMAYAQUAHxTAhtp0AAAAASUVORK5CYII=',
  'image/jpeg':
    '/9j/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAACAAIDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAb/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAABAb/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCQAHSj/9k=',
  'image/webp':
    'UklGRjQAAABXRUJQVlA4ICgAAABwAQCdASoCAAIAAUAmJaACdAFAAAD+771JMeitf/lK/+N3+7LeAAAA',
};

export function profileBytes(type: keyof typeof profileImages = 'image/png') {
  return new Uint8Array(Buffer.from(profileImages[type], 'base64'));
}

export function profileUpload(
  revision = 7,
  commandId: string = crypto.randomUUID(),
  type: keyof typeof profileImages = 'image/png',
) {
  const form = new FormData();
  form.set('file', new File([profileBytes(type)], 'photo', { type }));
  form.set('revision', String(revision));
  form.set('commandId', commandId);
  return new Request('https://gobime.test/api/profile/photo', {
    method: 'POST',
    body: form,
  });
}
