export interface ComponentToken<T> {
  readonly key: symbol;
  readonly name: string;
}

export const createComponentToken = <T>(name: string): ComponentToken<T> => ({
  key: Symbol(name),
  name
});
