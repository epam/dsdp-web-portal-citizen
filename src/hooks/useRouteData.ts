import { useMatches } from 'react-router';

type RouteData = {
  private?: boolean;
};

export default function useRouteData(): RouteData {
  const matches = useMatches();
  const matchesWithData = matches.map((match) => match.handle).filter(Boolean);
  const data: RouteData = {};
  matchesWithData.forEach((handle) => {
    Object.assign(data, handle);
  });
  return data;
}
