const axios = require('axios');
const Employee = require('../models/Employee');

// @desc    Get AI recommendation for an employee or all employees
// @route   POST /api/ai/recommend
exports.getRecommendation = async (req, res) => {
  try {
    const { employeeId, type } = req.body;
    // type can be: 'promotion', 'training', 'ranking', 'feedback'

    let employees;
    if (employeeId) {
      const emp = await Employee.findById(employeeId);
      if (!emp) {
        return res.status(404).json({
          success: false,
          message: 'Employee not found'
        });
      }
      employees = [emp];
    } else {
      employees = await Employee.find().sort({ performanceScore: -1 });
    }

    if (employees.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No employees found to analyze'
      });
    }

    const employeeData = employees.map(emp => ({
      name: emp.name,
      department: emp.department,
      skills: emp.skills.join(', '),
      performanceScore: emp.performanceScore,
      experience: emp.experience
    }));

    let prompt = '';
    const recommendationType = type || 'promotion';

    switch (recommendationType) {
      case 'promotion':
        prompt = `You are an expert HR analyst. Analyze the following employee data and provide promotion recommendations. For each employee, determine if they are ready for promotion based on their performance score, skills, and experience. Provide clear reasoning.

Employee Data:
${JSON.stringify(employeeData, null, 2)}

Please provide:
1. Promotion readiness status for each employee (Ready / Needs Development / Not Ready)
2. Specific reasons for your recommendation
3. Suggested next steps

Format your response in a clear, structured way with headers and bullet points.`;
        break;

      case 'training':
        prompt = `You are an expert HR training consultant. Analyze the following employee data and suggest personalized training plans.

Employee Data:
${JSON.stringify(employeeData, null, 2)}

For each employee, provide:
1. Skill gaps identified
2. Recommended training programs/courses
3. Priority level (High/Medium/Low)
4. Expected improvement areas

Format your response in a clear, structured way with headers and bullet points.`;
        break;

      case 'ranking':
        prompt = `You are an expert HR performance analyst. Rank the following employees based on their overall performance metrics.

Employee Data:
${JSON.stringify(employeeData, null, 2)}

Provide:
1. Overall ranking from best to lowest performer
2. Score breakdown and justification for each rank
3. Key strengths and areas for improvement per employee
4. Team performance summary

Format your response in a clear, structured way with headers and bullet points.`;
        break;

      case 'feedback':
        prompt = `You are an expert HR feedback specialist. Generate constructive performance feedback for each employee.

Employee Data:
${JSON.stringify(employeeData, null, 2)}

For each employee, provide:
1. Performance summary
2. Key achievements based on their score
3. Areas for improvement
4. Motivational feedback
5. Actionable goals for next quarter

Format your response in a clear, structured way with headers and bullet points.`;
        break;

      default:
        prompt = `Analyze this employee data and provide general HR recommendations: ${JSON.stringify(employeeData)}`;
    }

    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openrouter/free',
        messages: [
          {
            role: 'system',
            content: 'You are an expert HR analyst and performance management consultant. Provide detailed, actionable insights.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Employee Performance Analytics'
        },
        timeout: 30000
      }
    );

    const aiResponse = response.data.choices[0].message.content;

    res.json({
      success: true,
      type: recommendationType,
      data: {
        recommendation: aiResponse,
        employeesAnalyzed: employees.length,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('AI API Error:', error.response?.data || error.message);

    // Graceful error handling for AI API failures
    if (error.response?.status === 401 || error.response?.status === 403) {
      return res.status(200).json({
        success: true,
        type: req.body.type || 'promotion',
        data: {
          recommendation: '⚠️ AI Service Notice: The API key has expired or is invalid. Please update the API key in the backend .env file. The rest of the application continues to work normally.\n\nIn the meantime, here are general guidelines:\n- Employees with scores above 80 are typically promotion-ready\n- Employees with scores between 60-80 may benefit from targeted training\n- Employees below 60 should have a performance improvement plan',
          employeesAnalyzed: 0,
          generatedAt: new Date().toISOString(),
          isError: true
        }
      });
    }

    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return res.status(200).json({
        success: true,
        type: req.body.type || 'promotion',
        data: {
          recommendation: '⚠️ AI Service Timeout: The AI service took too long to respond. Please try again later.',
          employeesAnalyzed: 0,
          generatedAt: new Date().toISOString(),
          isError: true
        }
      });
    }

    res.status(200).json({
      success: true,
      type: req.body.type || 'promotion',
      data: {
        recommendation: '⚠️ AI Service Unavailable: Unable to connect to AI service. The rest of the application continues to work normally. Please try again later.',
        employeesAnalyzed: 0,
        generatedAt: new Date().toISOString(),
        isError: true
      }
    });
  }
};
