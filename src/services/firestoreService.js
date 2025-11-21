import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  getDocs,
  orderBy,
  getDoc,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';

const COLLECTION_NAME = 'expenses';

// Add a new expense
export const addExpense = async (userId, expenseData) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    console.log('Adding expense for user:', userId);
    console.log('Expense data:', expenseData);

    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      title: expenseData.title,
      amount: Number(expenseData.amount),
      category: expenseData.category,
      date: expenseData.date,
      description: expenseData.description || '',
      receipt: expenseData.receipt || null,
      userId: userId,
      createdAt: new Date().toISOString()
    });
    
    console.log('Expense added with ID:', docRef.id);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Add expense error:', error);
    console.error('Error code:', error.code);
    return { success: false, error: error.message };
  }
};

// Update an existing expense
export const updateExpense = async (expenseId, expenseData) => {
  try {
    if (!expenseId) {
      throw new Error('Expense ID is required');
    }

    console.log('Updating expense:', expenseId);
    console.log('New data:', expenseData);

    const expenseRef = doc(db, COLLECTION_NAME, expenseId);
    
    // First check if document exists
    const docSnap = await getDoc(expenseRef);
    if (!docSnap.exists()) {
      throw new Error('Expense not found');
    }

    await updateDoc(expenseRef, {
      title: expenseData.title,
      amount: Number(expenseData.amount),
      category: expenseData.category,
      date: expenseData.date,
      description: expenseData.description || '',
      receipt: expenseData.receipt || null,
      updatedAt: new Date().toISOString()
    });
    
    console.log('Expense updated successfully');
    return { success: true };
  } catch (error) {
    console.error('Update expense error:', error);
    console.error('Error code:', error.code);
    return { success: false, error: error.message };
  }
};

// Delete an expense
export const deleteExpense = async (expenseId) => {
  try {
    if (!expenseId) {
      throw new Error('Expense ID is required');
    }

    console.log('Deleting expense:', expenseId);

    const expenseRef = doc(db, COLLECTION_NAME, expenseId);
    
    // First check if document exists
    const docSnap = await getDoc(expenseRef);
    if (!docSnap.exists()) {
      throw new Error('Expense not found');
    }

    await deleteDoc(expenseRef);
    
    console.log('Expense deleted successfully');
    return { success: true };
  } catch (error) {
    console.error('Delete expense error:', error);
    console.error('Error code:', error.code);
    return { success: false, error: error.message };
  }
};

// Get all expenses for a user
export const getUserExpenses = async (userId) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    console.log('Fetching expenses for user:', userId);

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const expenses = [];
    
    querySnapshot.forEach((doc) => {
      expenses.push({ 
        id: doc.id, 
        ...doc.data() 
      });
    });
    
    console.log(`Found ${expenses.length} expenses`);
    return { success: true, expenses };
  } catch (error) {
    console.error('Get expenses error:', error);
    console.error('Error code:', error.code);
    
    // If it's an index error, provide helpful message
    if (error.code === 'failed-precondition') {
      return { 
        success: false, 
        error: 'Database index required. Check console for index creation link.' 
      };
    }
    
    return { success: false, error: error.message };
  }
};

// Get expenses by category (Optional)
export const getUserExpensesByCategory = async (userId, category) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    console.log('Fetching expenses for user:', userId, 'category:', category);

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('category', '==', category),
      orderBy('date', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const expenses = [];
    
    querySnapshot.forEach((doc) => {
      expenses.push({ 
        id: doc.id, 
        ...doc.data() 
      });
    });
    
    console.log(`Found ${expenses.length} expenses in category ${category}`);
    return { success: true, expenses };
  } catch (error) {
    console.error('Get expenses by category error:', error);
    return { success: false, error: error.message };
  }
};

// Get expenses by date range (Optional)
export const getUserExpensesByDateRange = async (userId, startDate, endDate) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    console.log('Fetching expenses from', startDate, 'to', endDate);

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const expenses = [];
    
    querySnapshot.forEach((doc) => {
      expenses.push({ 
        id: doc.id, 
        ...doc.data() 
      });
    });
    
    console.log(`Found ${expenses.length} expenses in date range`);
    return { success: true, expenses };
  } catch (error) {
    console.error('Get expenses by date range error:', error);
    return { success: false, error: error.message };
  }
};
export const subscribeToUserExpenses = (userId, callback) => {
  try {
    if (!userId) {
      throw new Error('User ID is required');
    }

    console.log('Setting up real-time listener for user:', userId);

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );
    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Export expenses to CSV
  const handleExportCSV = () => {
    if (expenses.length === 0) {
      alert('No expenses to export');
      return;
    }

    // Create CSV headers
    const headers = ['Date', 'Title', 'Category', 'Amount', 'Description'];
    
    // Create CSV rows
    const rows = expenses.map(expense => [
      expense.date,
      `"${expense.title}"`, // Quotes to handle commas in title
      expense.category,
      expense.amount,
      `"${expense.description || ''}"` // Quotes to handle commas in description
    ]);
    
    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

    // Return unsubscribe function
    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        const expenses = [];
        querySnapshot.forEach((doc) => {
          expenses.push({ 
            id: doc.id, 
            ...doc.data() 
          });
        });
        
        console.log('Real-time update: Found', expenses.length, 'expenses');
        callback({ success: true, expenses });
      },
      (error) => {
        console.error('Real-time listener error:', error);
        callback({ success: false, error: error.message });
      }
    );
    
    return unsubscribe;
  } catch (error) {
    console.error('Subscribe to expenses error:', error);
    return null;
  }
};