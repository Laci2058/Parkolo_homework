const swaggerUi = require('swagger-ui-express');

const swaggerDocument = {
  openapi: '3.0.0',

  info: {
    title: 'Parking Reservation API',
    description: 'API for managing parking spots and reservations',
    version: '1.0.0',
  },

  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Local development server',
    },
  ],

  tags: [
    {
      name: 'Parking Spots',
      description: 'Parking spot operations',
    },
    {
      name: 'Reservations',
      description: 'Reservation operations',
    },
  ],

  paths: {
    '/parking-spots': {
      get: {
        tags: ['Parking Spots'],
        summary: 'Get all parking spots',
        parameters: [
          {
            name: 'type', in: 'query',
            required: false,
            description: 'Filter parking spots by type',
            schema: {
              type: 'string',
              enum: ['family', 'ev-only', 'accessible', 'standard',],
            },
            example: 'accessible',
          },
        ],
        responses: {
          200: {
            description: 'List of parking spots',
            content: {
              'application/json': {
                schema: {
                  type: 'array', items: { $ref: '#/components/schemas/ParkingSpot', },
                },
              },
            },
          }, 400: {
            $ref: '#/components/responses/BadRequest',
          }, 500: {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/parking-spots/{name}': {
      get: {
        tags: ['Parking Spots'],
        summary: 'Get parking spot by name',
        parameters: [
          {
            $ref: '#/components/parameters/ParkingSpotName',
          },
        ],
        responses: {
          200: {
            description: 'Parking spot',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/ParkingSpot',
                },
              },
            },
          },
          404: {
            $ref: '#/components/responses/NotFound',
          },
        },
      },
    },

    '/parking-spots/{name}/reservations': {
      get: {
        tags: ['Reservations'],
        summary: 'Get reservations by parking spot name',
        parameters: [
          {
            name: 'name',
            in: 'path',
            required: true,
            description: 'Parking spot name',
            schema: {
              type: 'string',
            },
            example: 'A-01',
          },
        ],
        responses: {
          200: {
            description: 'List of reservations',
            content: {
              'application/json': {
                schema: {
                  type: 'array',
                  items: {
                    $ref: '#/components/schemas/Reservation',
                  },
                },
              },
            },
          },
          500: {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/reservations': {
      post: {
        tags: ['Reservations'],
        summary: 'Create reservation',
        description:
          'Creates a reservation if the parking spot is available for the requested time period.',

        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/CreateReservationRequest',
              },
              example: {
                parkingSpotName: 'A-01',
                startTime: '2026-08-10T10:00:00.000Z',
                endTime: '2026-08-10T12:00:00.000Z',
                requester: 'John Doe',
              },
            },
          },
        },

        responses: {
          201: {
            description: 'Reservation created successfully',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Reservation',
                },
              },
            },
          },

          400: {
            $ref: '#/components/responses/BadRequest',
          },

          404: {
            description: 'Parking spot not found',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error',
                },
              },
            },
          },

          409: {
            description: 'Parking spot already reserved for this period',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Error',
                },
              },
            },
          },

          500: {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },

    '/reservations/{id}': {
      get: {
        tags: ['Reservations'],
        summary: 'Get reservation by ID',

        parameters: [
          {
            $ref: '#/components/parameters/ReservationId',
          },
        ],

        responses: {
          200: {
            description: 'Reservation',
            content: {
              'application/json': {
                schema: {
                  $ref: '#/components/schemas/Reservation',
                },
              },
            },
          },

          400: {
            $ref: '#/components/responses/BadRequest',
          },

          404: {
            $ref: '#/components/responses/NotFound',
          },

          500: {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },

      delete: {
        tags: ['Reservations'],
        summary: 'Delete reservation by ID',

        parameters: [
          {
            $ref: '#/components/parameters/ReservationId',
          },
        ],

        responses: {
          204: {
            description: 'Reservation deleted successfully',
          },

          400: {
            $ref: '#/components/responses/BadRequest',
          },

          404: {
            $ref: '#/components/responses/NotFound',
          },

          500: {
            $ref: '#/components/responses/InternalServerError',
          },
        },
      },
    },
  },

  components: {
    parameters: {
      ParkingSpotName: {
        name: 'name',
        in: 'path',
        required: true,
        description: 'Parking spot name',
        schema: {
          type: 'string',
        },
        example: 'A-01',
      },

      ReservationId: {
        name: 'id',
        in: 'path',
        required: true,
        description: 'MongoDB reservation ID',
        schema: {
          type: 'string',
        },
        example: '6895c8a123456789abcdef12',
      },
    },

    schemas: {
      ParkingSpot: {
        type: 'object',
        required: ['name', 'type',],
        properties: {
          name: {
            type: 'string',
            example: 'A-01',
            description: 'Parking spot name',
          },
          type: {
            type: 'string',
            enum: ['family', 'ev-only', 'accessible', 'standard',],
            example: 'accessible',
            description: 'Type of the parking spot',
          },
        },
      },

      Reservation: {
        type: 'object',

        properties: {
          _id: {
            type: 'string',
            example: '6895c8a123456789abcdef12',
          },

          parkingSpot: {
            type: 'string',
            example: 'A-01',
          },

          startTime: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-10T10:00:00.000Z',
          },

          endTime: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-10T12:00:00.000Z',
          },

          requester: {
            type: 'string',
            example: 'John Doe',
          },
        },
      },

      CreateReservationRequest: {
        type: 'object',

        required: [
          'parkingSpotName',
          'startTime',
          'endTime',
          'requester',
        ],

        properties: {
          parkingSpotName: {
            type: 'string',
            example: 'A-01',
          },

          startTime: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-10T10:00:00.000Z',
          },

          endTime: {
            type: 'string',
            format: 'date-time',
            example: '2026-08-10T12:00:00.000Z',
          },

          requester: {
            type: 'string',
            example: 'John Doe',
          },
        },
      },

      Error: {
        type: 'object',

        properties: {
          message: {
            type: 'string',
            example: 'Parking spot not found',
          },
        },
      },
    },

    responses: {
      BadRequest: {
        description: 'Bad request',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error',
            },
          },
        },
      },

      NotFound: {
        description: 'Resource not found',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error',
            },
          },
        },
      },

      InternalServerError: {
        description: 'Internal server error',
        content: {
          'application/json': {
            schema: {
              $ref: '#/components/schemas/Error',
            },
          },
        },
      },
    },
  },
};

module.exports = {
  swaggerUi,
  swaggerDocument,
};