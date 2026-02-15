import { useState, useEffect, useCallback } from 'react'
import { Form, Input, Modal, Select, Table, DatePicker } from 'antd'
import { UnorderedListOutlined, AreaChartOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import Layout from '../components/layouts/Layout'
import api from '../api/api'
import { toast } from 'react-toastify'
import Spinner from '../components/Spinner';
import moment from 'moment'
import Analytics from '../components/Analytics';
import '../styles/homePage.css'

const { RangePicker } = DatePicker;

const HomePage = () => {

  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [allTransactions, setAllTransactions] = useState([]);
  const [frequency, setFrequency] = useState('365');
  const [selectedDate, setSelectedDate] = useState([]);
  const [type, setType] = useState('all');
  const [viewData, setViewData] = useState('table');
  const [editable, setEditable] = useState(null);

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      render: (text) => <span className="table-date">{moment(text).format('YYYY-MM-DD')}</span>
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      render: (amount, record) => (
        <span className={`table-amount ${record.type}`}>
          ₹{amount.toLocaleString()}
        </span>
      )
    },
    {
      title: 'Type',
      dataIndex: 'type',
      render: (type) => (
        <span className={`type-badge ${type}`}>
          {type}
        </span>
      )
    },
    {
      title: 'Category',
      dataIndex: 'category',
      render: (category) => (
        <span className="category-tag">
          {category}
        </span>
      )
    },
    {
      title: 'Reference',
      dataIndex: 'reference',
    },
    {
      title: 'Actions',
      render: (text, record) => (
        <div className="action-buttons">
          <button 
            className="action-btn edit-btn"
            onClick={() => {
              setEditable(record);
              setShowModal(true);
            }}
          >
            <EditOutlined />
          </button>
          <button 
            className="action-btn delete-btn"
            onClick={() => handleDelete(record)}
          >
            <DeleteOutlined />
          </button>
        </div>
      )
    }
  ]

  const handleDelete = async (record) => {
    try {
      setLoading(true);
      await api.delete('/transactions/delete-transaction', {
        data: { transactionId: record._id }
      });
      toast.success("Transaction deleted successfully");
      getAllTransactions();
    } catch (error) {
      toast.error("Unable to delete");
    } finally{
      setLoading(false);
    }
  }

  const handleSubmit = async (values) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      setLoading(true);
      if(editable){
        await api.put('/transactions/edit-transaction', {transactionId: editable._id, payload: {...values, userId: user._id}});
        toast.success("Transaction Updated Successfully");
      } else{
        await api.post('/transactions/add-transaction', { ...values, userId: user._id });
        toast.success("Transaction Added Successfully");
      }
      setShowModal(false);
      setEditable(null);
      getAllTransactions();
    } catch (error) {
      toast.error("Failed to add transaction");
    } finally {
      setLoading(false);
    }
  };

  const getAllTransactions = useCallback(async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      setLoading(true);     
      const res = await api.get('/transactions/get-transaction', {
        params: {
          userId: user._id,
          frequency: frequency,
          type: type,
          selectedDate: selectedDate.length > 0 ? JSON.stringify(selectedDate) : undefined,
        }
      });
      setAllTransactions(res.data);
    } catch (error) {
      toast.error("Failed to fetch transactions");
    } finally {
      setLoading(false);
    }
  }, [frequency, selectedDate, type]);

  useEffect(() => {
    getAllTransactions();
  }, [getAllTransactions]);

  return (
    <Layout>
      {loading && <Spinner />}
      
      <div className="home-page-container">
        {/* Header Section */}
        <div className="page-header">
          <div className="header-content">
            <h1 className="page-title">Transactions</h1>
            <p className="page-subtitle">Track and manage your financial activities</p>
          </div>
          <button 
            className='add-transaction-btn' 
            onClick={() => setShowModal(true)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span>Add Transaction</span>
          </button>
        </div>

        {/* Filters Section */}
        <div className='filters-container'>
          <div className="filter-group">
            <label className="filter-label">Frequency</label>
            <Select 
              className='filter-select' 
              value={frequency} 
              onChange={(values) => setFrequency(values)}
            >
              <Select.Option value='7'>Last Week</Select.Option>
              <Select.Option value='30'>Last Month</Select.Option>
              <Select.Option value='365'>Last Year</Select.Option>
              <Select.Option value='custom'>Custom Range</Select.Option>
            </Select>
          </div>

          {frequency === 'custom' && (
            <div className="filter-group">
              <label className="filter-label">Date Range</label>
              <RangePicker 
                className="date-range-picker"
                value={selectedDate} 
                onChange={(values) => { setSelectedDate(values) }} 
              />
            </div>
          )}

          <div className="filter-group">
            <label className="filter-label">Type</label>
            <Select 
              className='filter-select'
              value={type} 
              onChange={(values) => setType(values)}
            >
              <Select.Option value='all'>All Types</Select.Option>
              <Select.Option value='income'>Income</Select.Option>
              <Select.Option value='expense'>Expense</Select.Option>
            </Select>
          </div>

          <div className="view-toggle">
            <button
              className={`view-btn ${viewData === 'table' ? 'active' : ''}`}
              onClick={() => setViewData('table')}
            >
              <UnorderedListOutlined />
              <span>Table</span>
            </button>
            <button
              className={`view-btn ${viewData === 'analytics' ? 'active' : ''}`}
              onClick={() => setViewData('analytics')}
            >
              <AreaChartOutlined />
              <span>Analytics</span>
            </button>
          </div>
        </div>

        {/* Content Section */}
        <div className='content-area'>
          {viewData === 'table' ? (
            <div className="table-wrapper">
              <Table 
                columns={columns} 
                dataSource={allTransactions}
                pagination={{ pageSize: 10 }}
                rowKey="_id"
              />
            </div>
          ) : (
            <Analytics allTransactions={allTransactions}/>
          )}
        </div>
      </div>

      {/* Modal */}
      <Modal 
        title={editable ? 'Edit Transaction' : 'Add Transaction'}
        open={showModal} 
        onCancel={() => {
          setShowModal(false);
          setEditable(null);
        }} 
        footer={false}
        className="transaction-modal"
      >
        <Form 
          layout='vertical' 
          onFinish={handleSubmit} 
          initialValues={editable}
          className="transaction-form"
        >
          <Form.Item 
            label='Amount' 
            name='amount'
            rules={[{ required: true, message: 'Please enter amount' }]}
          >
            <Input 
              type='number' 
              placeholder='Enter amount'
              prefix="₹"
            />
          </Form.Item>

          <Form.Item 
            label='Type' 
            name='type'
            rules={[{ required: true, message: 'Please select type' }]}
          >
            <Select placeholder="Select transaction type">
              <Select.Option value='income'>Income</Select.Option>
              <Select.Option value='expense'>Expense</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item 
            label='Category' 
            name='category'
            rules={[{ required: true, message: 'Please select category' }]}
          >
            <Select placeholder="Select category">
              <Select.Option value='salary'>Salary</Select.Option>
              <Select.Option value='tip'>Tip</Select.Option>
              <Select.Option value='project'>Project</Select.Option>
              <Select.Option value='food'>Food</Select.Option>
              <Select.Option value='movie'>Movie</Select.Option>
              <Select.Option value='bills'>Bills</Select.Option>
              <Select.Option value='medical'>Medical</Select.Option>
              <Select.Option value='fee'>Fee</Select.Option>
              <Select.Option value='tax'>Tax</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item 
            label='Reference' 
            name='reference'
          >
            <Input 
              type='text' 
              placeholder='Add a reference note'
            />
          </Form.Item>

          <Form.Item 
            label='Description' 
            name='description'
          >
            <Input 
              type='text' 
              placeholder='Additional details'
            />
          </Form.Item>

          <Form.Item 
            label='Date' 
            name='date'
            rules={[{ required: true, message: 'Please select date' }]}
          >
            <Input type='date' />
          </Form.Item>

          <div className='form-actions'>
            <button 
              type='button' 
              className='btn-cancel'
              onClick={() => {
                setShowModal(false);
                setEditable(null);
              }}
            >
              Cancel
            </button>
            <button type='submit' className='btn-save'>
              {editable ? 'Update' : 'Save'} Transaction
            </button>
          </div>
        </Form>
      </Modal>
    </Layout>
  )
}

export default HomePage