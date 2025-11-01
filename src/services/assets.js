export function assetPath(name) {
  return `${process.env.PUBLIC_URL}/assets/${name}`;
}

export function preferLocalAsset(localName, remoteUrl) {
  // Toggle via REACT_APP_LOCAL_ASSETS=true to use local files placed in public/assets
  const useLocal = String(process.env.REACT_APP_LOCAL_ASSETS || '').toLowerCase() === 'true';
  return useLocal ? assetPath(localName) : remoteUrl;
}