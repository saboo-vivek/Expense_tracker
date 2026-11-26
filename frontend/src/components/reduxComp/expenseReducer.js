// reducer.js
import {
   ADD_EXPENSE,
   DELETE_EXPENSE,
   EDIT_EXPENSE,
   FETCH_EXPENSES,
   LOGOUT,
} from "./actions";

const initialState = {
   expenses: [],
};

const expenseReducer = (state = initialState, action) => {
   switch (action.type) {
      case FETCH_EXPENSES:
         return {
            ...state,
            expenses: action.payload,
         };
      case ADD_EXPENSE:
         return {
            ...state,
            expenses: [action.payload, ...state.expenses],
         };
      case DELETE_EXPENSE:
         return {
            ...state,
            expenses: state.expenses.filter(
               (expense) => (expense._id || expense.id) !== action.payload
            ),
         };
      case EDIT_EXPENSE:
         return {
            ...state,
            expenses: state.expenses.map((expense) =>
               (expense._id || expense.id) === (action.payload._id || action.payload.id)
                  ? action.payload
                  : expense
            ),
         };
      case LOGOUT:
         return initialState;
      default:
         return state;
   }
};

export default expenseReducer;
