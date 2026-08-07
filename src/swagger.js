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
                responses: {
                    200: {
                        description: 'List of parking spots',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: {
                                        $ref: '#/components/schemas/ParkingSpot',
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

        '/parking-spots/{parkingSpotName}': {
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

        '/parking-spots/{parkingSpotName}/reservations': {
            get: {
                tags: ['Reservations'],
                summary: 'Get reservations by parking spot name',
                parameters: [
                    {
                        $ref: '#/components/parameters/ParkingSpotName',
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
                },
            },
        },

        '/reservations': {
            post: {
                tags: ['Reservations'],
                summary: 'Create reservation',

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
                    },

                    409: {
                        description: 'Parking spot already reserved for this period',
                    },
                },
            },
        },

        '/reservations/{parkingSpotName}/{requester}': {
            get: {
                tags: ['Reservations'],
                summary: 'Get reservation by parking spot name and requester',

                parameters: [
                    {
                        $ref: '#/components/parameters/ParkingSpotName',
                    },
                    {
                        $ref: '#/components/parameters/Requester',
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

                    404: {
                        $ref: '#/components/responses/NotFound',
                    },
                },
            },

            delete: {
                tags: ['Reservations'],
                summary: 'Delete reservation',

                parameters: [
                    {
                        $ref: '#/components/parameters/ParkingSpotName',
                    },
                    {
                        $ref: '#/components/parameters/Requester',
                    },
                ],

                responses: {
                    204: {
                        description: 'Reservation deleted successfully',
                    },

                    404: {
                        $ref: '#/components/responses/NotFound',
                    },
                },
            },
        },
    },

    components: {
        parameters: {
            ParkingSpotName: {
                name: 'parkingSpotName',
                in: 'path',
                required: true,
                description: 'Parking spot name',
                schema: {
                    type: 'string',
                },
                example: 'A-01',
            },

            Requester: {
                name: 'requester',
                in: 'path',
                required: true,
                description: 'Person who created the reservation',
                schema: {
                    type: 'string',
                },
                example: 'John Doe',
            },
        },

        schemas: {
            ParkingSpot: {
                type: 'object',
                required: [
                    'parkingSpotName',
                    'available',
                ],

                properties: {
                    name: {
                        type: 'string',
                        example: 'A-01',
                    },

                    available: {
                        type: 'boolean',
                        example: true,
                    },
                },
            },

            Reservation: {
                type: 'object',

                properties: {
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