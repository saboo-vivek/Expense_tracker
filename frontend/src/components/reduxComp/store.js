import { createStore, combineReducers } from "redux";
import authReducer from "./authReducer";
import expenseReducer from "./expenseReducer";

const rootReducer = combineReducers({
   auth: authReducer,
   expenses: expenseReducer,
});

const store = createStore(rootReducer);

export default store;
