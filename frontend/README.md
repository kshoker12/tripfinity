## Routing
1. In routes.ts, we can define a route by adding to the RouteConfig: 
- Index route accessed using '/'. All pages' .tsx file should be inside routes/ folder. 
```Javascript
export default [
    index('routes/home.tsx')
] satisfies RouteConfig;
```
- Normal Route: Add a url as first argument to route and the path to the .tsx file, the page is defined in within the routes/ folder. This also entails that all pages (.tsx files) should be defined within routes/ folder. 
```Javascript
export default [
    route('pageurl','routes/page.tsx')
] satisfies RouteConfig;
```
2. Add Navigation Bar across pages. 
- Construct navigation bar in routes/ as follows: The outlet is where the page itself will render
```Javascript
import { Outlet } from 'react-router'

export default function Navigation() {
    return (
        <>
            ...Navigation Bar content
            <Outlet/>
        </>
    )
}
```
- Now in routes.ts, wrap all pages supporting this navigation bar as follows
```Javascript
import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
	layout('routes/navigation.tsx', [
		index('routes/home.tsx'),
		route('products/:productId', 'routes/Product.tsx'),
		route('products', 'routes/Products.tsx'),
		route('search-products', 'routes/SearchProducts.tsx'),
		route('checkout', 'routes/Checkout.tsx'),
	]),
] satisfies RouteConfig;
```

3. How to route in .tsx
- Basically use an element called <NavLink to = 'urlname/'/> or <Link to = 'urlname/'/> and wrap it around a button or something
```Javascript
    <Link to = 'urlname/'>
        <button>Click to route to urlname/</button>
    </Link>
```

## REDUX Usage
I have setup a slice for each of the widgets to keep them decoupled and also a global app slice where shared variables across widgets will be defined. 

**Defining a new variable in reducer**
1. In types/ folder I have defined a type file for each widget and it includes an State type for each slice. Define variable in there. 
```Javascript
export interface AppState {
    varName: Type
}
```
2. Then initialize a default value in /store/slices/ for that reducer. 
```Javascript
const initialState: AppState {
    varName: Val
}
```

**Defining a reducer action**
1. In slices/, within the reducer define action using template below: 
```Javascript
reducerAction(state, action: PayloadAction<T>) {
    ...
}
```
2. Then at the bottom of the slice file, export this function
```Javascript
export const { reducerAction } = reducer.actions;
```
3. Then this can be used in .tsx file by first accessing dispatch function
```Javascript
const dispatch = useAppDispatch();
```
4. Then you can call any reducer action in the entire store by:
```Javascript
dispatch(reducerAction({...payload}));
```

**Accessing slice variables**
1. In store/selectors/, use template below:
```Javascript
export const selectVar = createSelector(selectItinerariesState, (appState) => appState.var);
```
2. Then in whichever .tsx file you need this in, access using 
```Javascript
const var = useAppSelector(selectVar);
```
3. This ensures the specific .tsx component is only subscribed to this variable and will only rerender on change of this variable instead of any variable in the store. 

## Formatter
I have setup a file formatter for all files within app/. Call **npm run format** to format files. I have used standard formatting rules but we can change if needed. 

