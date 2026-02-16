export const idlFactory = ({ IDL }: any) => {
  return IDL.Service({
    ping: IDL.Func([], [IDL.Bool], ['query'])
  });
};
